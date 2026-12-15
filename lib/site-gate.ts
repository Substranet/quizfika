const SITE_GATE_BODY = "Quizfika är inte öppen än.";
const SITE_GATE_CHALLENGE = 'Basic realm="Quizfika", charset="UTF-8"';

export type SiteGateDecision = { action: "pass"; noindex: boolean } | { action: "deny" };

function nonEmpty(value: string | undefined): string | undefined {
  if (value == null || value.length === 0) return undefined;
  return value;
}

/**
 * Compares UTF-8 bytes without returning at the first mismatch.
 * Middleware runs on the Edge runtime, which has no node:crypto.
 */
function timingSafeEqualString(left: string, right: string): boolean {
  const encoder = new TextEncoder();
  const a = encoder.encode(left);
  const b = encoder.encode(right);
  const length = Math.max(a.length, b.length);
  let diff = a.length === b.length ? 0 : 1;
  for (let i = 0; i < length; i += 1) {
    const av = i < a.length ? (a[i] ?? 0) : 0;
    const bv = i < b.length ? (b[i] ?? 0) : 0;
    diff |= av ^ bv;
  }
  return diff === 0;
}

function decodeBase64(encoded: string): string | null {
  try {
    const binary = atob(encoded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

function parseBasicAuth(header: string | null): { username: string; password: string } | null {
  if (!header) return null;
  const match = /^basic\s+(\S+)$/i.exec(header.trim());
  const encoded = match?.[1];
  if (!encoded) return null;
  const decoded = decodeBase64(encoded);
  if (decoded == null) return null;
  const colon = decoded.indexOf(":");
  if (colon < 0) return null;
  return { username: decoded.slice(0, colon), password: decoded.slice(colon + 1) };
}

function isCronPath(pathname: string): boolean {
  return pathname === "/api/cron" || pathname.startsWith("/api/cron/");
}

export function decideSiteGate(input: {
  pathname: string;
  authorization: string | null;
  sitePassword: string | undefined;
  siteUser: string | undefined;
}): SiteGateDecision {
  if (isCronPath(input.pathname)) return { action: "pass", noindex: false };

  const sitePassword = nonEmpty(input.sitePassword);
  if (!sitePassword) return { action: "pass", noindex: false };

  const parsed = parseBasicAuth(input.authorization);
  if (!parsed) return { action: "deny" };

  const passwordOk = timingSafeEqualString(parsed.password, sitePassword);
  const siteUser = nonEmpty(input.siteUser);
  const userOk = siteUser === undefined ? true : timingSafeEqualString(parsed.username, siteUser);
  if (!(passwordOk && userOk)) return { action: "deny" };
  return { action: "pass", noindex: true };
}

export function siteGateDeniedResponse(): Response {
  return new Response(SITE_GATE_BODY, {
    status: 401,
    headers: {
      "WWW-Authenticate": SITE_GATE_CHALLENGE,
      "X-Robots-Tag": "noindex",
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
