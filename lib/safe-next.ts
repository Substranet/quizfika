export const EDITOR_PATH = "/live/quiz/ny";
export const SIGNUP_PATH = "/skapa-konto";

/** Relative in-app path only. Rejects protocol-relative and absolute URLs. */
export function safeNextPath(value: unknown, fallback = EDITOR_PATH): string {
  if (typeof value !== "string") return fallback;
  const path = value.trim();
  if (!path.startsWith("/")) return fallback;
  if (path.startsWith("//") || path.startsWith("/\\")) return fallback;
  if (path.includes("\\") || path.includes("://") || path.includes("\n") || path.includes("\r")) return fallback;
  return path;
}

export function createQuizHref(hasAccount: boolean): string {
  if (hasAccount) return EDITOR_PATH;
  return `${SIGNUP_PATH}?next=${encodeURIComponent(EDITOR_PATH)}`;
}
