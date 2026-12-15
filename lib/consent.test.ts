import { describe, expect, it } from "vitest";
import {
  CONSENT_COOKIE,
  CONSENT_VERSION,
  acceptAllConsent,
  consentAllows,
  consentCookieAttribute,
  customConsent,
  necessaryOnlyConsent,
  parseConsent,
  readStoredConsent,
  serializeConsent,
} from "@/lib/consent";

describe("cookie consent", () => {
  it("keeps statistics and marketing off for necessary only", () => {
    const choice = necessaryOnlyConsent(new Date("2026-12-15T12:00:00.000Z"));
    expect(choice.necessary).toBe(true);
    expect(choice.statistics).toBe(false);
    expect(choice.marketing).toBe(false);
    expect(choice.version).toBe(CONSENT_VERSION);
    expect(consentAllows(choice, "statistics")).toBe(false);
    expect(consentAllows(choice, "marketing")).toBe(false);
  });

  it("allows optional scripts only after that category is accepted", () => {
    const all = acceptAllConsent();
    expect(consentAllows(all, "statistics")).toBe(true);
    expect(consentAllows(all, "marketing")).toBe(true);

    const statsOnly = customConsent({ statistics: true, marketing: false });
    expect(consentAllows(statsOnly, "statistics")).toBe(true);
    expect(consentAllows(statsOnly, "marketing")).toBe(false);
    expect(consentAllows(null, "statistics")).toBe(false);
  });

  it("round-trips the choice and ignores an old version", () => {
    const raw = serializeConsent(necessaryOnlyConsent());
    const parsed = parseConsent(raw);
    expect(parsed?.statistics).toBe(false);
    expect(parsed?.marketing).toBe(false);
    expect(parsed?.necessary).toBe(true);

    const stale = encodeURIComponent(JSON.stringify({ version: "2020-01-01", necessary: true, statistics: true, marketing: true }));
    expect(parseConsent(stale)).toBeNull();
    expect(parseConsent("not-json")).toBeNull();
    expect(parseConsent(null)).toBeNull();
  });

  it("reads the first-party cookie before local storage", () => {
    const cookieValue = serializeConsent(acceptAllConsent());
    const localValue = serializeConsent(necessaryOnlyConsent());
    const header = `quizfika-theme=dark; ${CONSENT_COOKIE}=${cookieValue}`;
    const choice = readStoredConsent(header, localValue);
    expect(choice?.statistics).toBe(true);
    expect(choice?.marketing).toBe(true);
  });

  it("falls back to local storage and writes a first-party cookie", () => {
    const localValue = serializeConsent(customConsent({ statistics: false, marketing: true }));
    const choice = readStoredConsent("quizfika-theme=light", localValue);
    expect(choice?.marketing).toBe(true);
    expect(choice?.statistics).toBe(false);

    const baked = consentCookieAttribute(serializeConsent(choice!), false);
    expect(baked.startsWith(`${CONSENT_COOKIE}=`)).toBe(true);
    expect(baked).toContain("samesite=lax");
    expect(baked).not.toContain("secure");
    expect(consentCookieAttribute("abc", true)).toContain("; secure");
  });
});
