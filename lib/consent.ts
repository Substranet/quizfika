/**
 * First-party cookie consent for Quizfika.
 *
 * Necessary cookies are always allowed. Statistics and marketing stay off
 * until the visitor opts in for the current version. No non-essential
 * script should be injected unless `consentAllows` returns true.
 */

export const CONSENT_VERSION = "2026-12-15";
export const CONSENT_COOKIE = "quizfika_consent";
export const CONSENT_STORAGE_KEY = "quizfika_consent";
export const CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 180;
export const CONSENT_OPEN_EVENT = "quizfika-consent-open";

export type ConsentCategory = "necessary" | "statistics" | "marketing";

export type StoredConsent = {
  version: string;
  necessary: true;
  statistics: boolean;
  marketing: boolean;
  updatedAt: string;
};

export type OptionalConsentCategory = "statistics" | "marketing";

export function acceptAllConsent(now = new Date()): StoredConsent {
  return {
    version: CONSENT_VERSION,
    necessary: true,
    statistics: true,
    marketing: true,
    updatedAt: now.toISOString(),
  };
}

export function necessaryOnlyConsent(now = new Date()): StoredConsent {
  return {
    version: CONSENT_VERSION,
    necessary: true,
    statistics: false,
    marketing: false,
    updatedAt: now.toISOString(),
  };
}

export function customConsent(
  choice: { statistics: boolean; marketing: boolean },
  now = new Date(),
): StoredConsent {
  return {
    version: CONSENT_VERSION,
    necessary: true,
    statistics: choice.statistics === true,
    marketing: choice.marketing === true,
    updatedAt: now.toISOString(),
  };
}

export function serializeConsent(consent: StoredConsent): string {
  return encodeURIComponent(JSON.stringify(consent));
}

function decodeRaw(raw: string): string {
  if (!raw.startsWith("%")) return raw;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export function parseConsent(raw: string | null | undefined): StoredConsent | null {
  if (!raw) return null;
  let data: unknown;
  try {
    data = JSON.parse(decodeRaw(raw));
  } catch {
    return null;
  }
  if (!data || typeof data !== "object") return null;
  const record = data as Record<string, unknown>;
  if (record.version !== CONSENT_VERSION) return null;
  if (record.necessary !== true) return null;
  return {
    version: CONSENT_VERSION,
    necessary: true,
    statistics: record.statistics === true,
    marketing: record.marketing === true,
    updatedAt: typeof record.updatedAt === "string" ? record.updatedAt : "",
  };
}

/**
 * Whether a future analytics or marketing script may load.
 * Necessary cookies do not go through this gate.
 */
export function consentAllows(consent: StoredConsent | null, category: OptionalConsentCategory): boolean {
  if (!consent || consent.version !== CONSENT_VERSION) return false;
  return consent[category] === true;
}

export function readCookieValue(cookieHeader: string, name: string): string | null {
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const trimmed = part.trim();
    const eq = trimmed.indexOf("=");
    if (eq < 0) continue;
    if (trimmed.slice(0, eq) !== name) continue;
    return trimmed.slice(eq + 1);
  }
  return null;
}

export function readStoredConsent(documentCookie: string, localValue: string | null): StoredConsent | null {
  return parseConsent(readCookieValue(documentCookie, CONSENT_COOKIE)) ?? parseConsent(localValue);
}

export function consentCookieAttribute(serialized: string, secure: boolean): string {
  const secureFlag = secure ? "; secure" : "";
  return `${CONSENT_COOKIE}=${serialized}; path=/; max-age=${CONSENT_MAX_AGE_SECONDS}; samesite=lax${secureFlag}`;
}
