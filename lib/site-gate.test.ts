import { describe, expect, it } from "vitest";
import { decideSiteGate, siteGateDeniedResponse } from "@/lib/site-gate";

const password = "fika-secret";

function basic(username: string, pass: string): string {
  return `Basic ${Buffer.from(`${username}:${pass}`, "utf8").toString("base64")}`;
}

function decide(
  pathname: string,
  authorization: string | null,
  sitePassword?: string,
  siteUser?: string,
) {
  return decideSiteGate({ pathname, authorization, sitePassword, siteUser });
}

describe("site gate", () => {
  it("stays off when SITE_PASSWORD is unset or empty", () => {
    expect(decide("/", null, undefined)).toEqual({ action: "pass", noindex: false });
    expect(decide("/join", null, "")).toEqual({ action: "pass", noindex: false });
    expect(decide("/api/health", basic("anyone", "ignored"), undefined)).toEqual({
      action: "pass",
      noindex: false,
    });
  });

  it("returns 401 without credentials", async () => {
    expect(decide("/spela/482913", null, password)).toEqual({ action: "deny" });
    expect(decide("/api/quiz/start", "Bearer token", password)).toEqual({ action: "deny" });

    const response = siteGateDeniedResponse();
    expect(response.status).toBe(401);
    expect(response.headers.get("WWW-Authenticate")).toBe(
      'Basic realm="Quizfika", charset="UTF-8"',
    );
    expect(response.headers.get("X-Robots-Tag")).toBe("noindex");
    expect(await response.text()).toBe("Quizfika är inte öppen än.");
  });

  it("returns 401 with a wrong password", () => {
    expect(decide("/", basic("guest", "nope"), password)).toEqual({ action: "deny" });
    expect(decide("/api/health", basic("guest", `${password}x`), password)).toEqual({
      action: "deny",
    });
    expect(decide("/join", basic("guest", password.slice(0, -1)), password)).toEqual({
      action: "deny",
    });
  });

  it("passes with the right password and marks the response noindex", () => {
    expect(decide("/", basic("anyone", password), password)).toEqual({
      action: "pass",
      noindex: true,
    });
    expect(decide("/api/leaderboard", basic("other-name", password), password)).toEqual({
      action: "pass",
      noindex: true,
    });
    expect(decide("/spela/482913", basic("ö", "lösen"), "lösen")).toEqual({
      action: "pass",
      noindex: true,
    });
    expect(decide("/join", basic("guest", "a:b"), "a:b")).toEqual({
      action: "pass",
      noindex: true,
    });
  });

  it("excludes /api/cron even when the gate is on", () => {
    expect(decide("/api/cron/retention", null, password)).toEqual({
      action: "pass",
      noindex: false,
    });
    expect(decide("/api/cron/retention", "Bearer cron-secret", password)).toEqual({
      action: "pass",
      noindex: false,
    });
    expect(decide("/api/cron", null, password)).toEqual({ action: "pass", noindex: false });
    expect(decide("/api/cronjob", null, password)).toEqual({ action: "deny" });
  });

  it("requires SITE_USER when that variable is set", () => {
    expect(decide("/", basic("wrong", password), password, "owner")).toEqual({ action: "deny" });
    expect(decide("/", basic("owner", "nope"), password, "owner")).toEqual({ action: "deny" });
    expect(decide("/", basic("owner", password), password, "owner")).toEqual({
      action: "pass",
      noindex: true,
    });
    expect(decide("/", basic("owner", password), password, "")).toEqual({
      action: "pass",
      noindex: true,
    });
  });
});
