import { NextRequest } from "next/server";
import { afterEach, describe, expect, it } from "vitest";
import { middleware } from "@/middleware";

const originalPassword = process.env.SITE_PASSWORD;
const originalUser = process.env.SITE_USER;

afterEach(() => {
  if (originalPassword === undefined) delete process.env.SITE_PASSWORD;
  else process.env.SITE_PASSWORD = originalPassword;
  if (originalUser === undefined) delete process.env.SITE_USER;
  else process.env.SITE_USER = originalUser;
});

function call(pathname: string, authorization?: string) {
  const headers = new Headers();
  if (authorization) headers.set("authorization", authorization);
  return middleware(new NextRequest(new URL(pathname, "http://localhost"), { headers }));
}

describe("middleware", () => {
  it("does not gate when SITE_PASSWORD is unset", () => {
    delete process.env.SITE_PASSWORD;
    const response = call("/");
    expect(response.status).toBe(200);
    expect(response.headers.get("X-Robots-Tag")).toBeNull();
  });

  it("returns 401 without credentials", async () => {
    process.env.SITE_PASSWORD = "fika-secret";
    const response = call("/join");
    expect(response.status).toBe(401);
    expect(response.headers.get("WWW-Authenticate")).toBe(
      'Basic realm="Quizfika", charset="UTF-8"',
    );
    expect(response.headers.get("X-Robots-Tag")).toBe("noindex");
    expect(await response.text()).toBe("Quizfika är inte öppen än.");
  });

  it("returns 401 with a wrong password", () => {
    process.env.SITE_PASSWORD = "fika-secret";
    const authorization = `Basic ${Buffer.from("guest:wrong", "utf8").toString("base64")}`;
    expect(call("/api/health", authorization).status).toBe(401);
  });

  it("passes with the right password and sets noindex", () => {
    process.env.SITE_PASSWORD = "fika-secret";
    const authorization = `Basic ${Buffer.from("guest:fika-secret", "utf8").toString("base64")}`;
    const response = call("/spela/482913", authorization);
    expect(response.status).toBe(200);
    expect(response.headers.get("X-Robots-Tag")).toBe("noindex");
    expect(response.headers.get("WWW-Authenticate")).toBeNull();
  });

  it("leaves /api/cron out of the gate", () => {
    process.env.SITE_PASSWORD = "fika-secret";
    const response = call("/api/cron/retention");
    expect(response.status).toBe(200);
    expect(response.headers.get("WWW-Authenticate")).toBeNull();
    expect(response.headers.get("X-Robots-Tag")).toBeNull();
  });
});
