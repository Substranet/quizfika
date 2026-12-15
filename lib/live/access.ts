import { cookies } from "next/headers";
import type { User } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { jsonError } from "@/lib/http";
import { BUZZER_COOKIE, BUZZER_HEADER } from "@/lib/live/constants";

export { BUZZER_COOKIE, BUZZER_HEADER };

export async function requireHost(): Promise<{ ok: true; user: User } | { ok: false; response: Response }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, response: jsonError("UNAUTHORIZED", 401) };
  if (user.isGuest) return { ok: false, response: jsonError("HOST_ONLY", 403) };
  return { ok: true, user };
}

export async function readBuzzerToken(request: Request, pin: string): Promise<string | null> {
  const header = request.headers.get(BUZZER_HEADER)?.trim();
  if (header) return header;
  const jar = await cookies();
  const value = jar.get(BUZZER_COOKIE)?.value;
  if (!value) return null;
  const dot = value.indexOf(".");
  if (dot < 0 || value.slice(0, dot) !== pin) return null;
  return value.slice(dot + 1) || null;
}

export async function setBuzzerCookie(pin: string, token: string): Promise<void> {
  const jar = await cookies();
  jar.set(BUZZER_COOKIE, `${pin}.${token}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
}
