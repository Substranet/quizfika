import { checkPassword, createSession, toPublicUser } from "@/lib/auth";
import { json, jsonError, readJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { signinSchema } from "@/lib/validators";

export async function POST(request: Request) {
  if (!rateLimit(clientKey(request, "signin"), 10, 10 * 60 * 1000)) {
    return jsonError("RATE_LIMITED", 429);
  }
  const parsed = signinSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError("INVALID_INPUT", 400);

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  const passwordHash = user && !user.isGuest ? user.passwordHash : null;
  const matches = await checkPassword(parsed.data.password, passwordHash);
  if (!user || user.isGuest || !user.passwordHash || !matches) {
    return jsonError("INVALID_CREDENTIALS", 401);
  }

  await createSession(user.id);
  return json({ user: toPublicUser(user) });
}
