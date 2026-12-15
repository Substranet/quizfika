import { signupConsentWrite } from "@/lib/account";
import { createSession, getCurrentUser, hashPassword, toPublicUser } from "@/lib/auth";
import { json, jsonError, readJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { consentErrorCode, signupSchema } from "@/lib/validators";

export async function POST(request: Request) {
  if (!rateLimit(clientKey(request, "signup"), 10, 10 * 60 * 1000)) {
    return jsonError("RATE_LIMITED", 429);
  }
  const parsed = signupSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(consentErrorCode(parsed.error) ?? "INVALID_INPUT", 400);

  const current = await getCurrentUser();
  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing && existing.id !== current?.id) return jsonError("EMAIL_IN_USE", 409);

  const passwordHash = await hashPassword(parsed.data.password);
  const consents = signupConsentWrite();
  if (current?.isGuest) {
    const user = await prisma.user.update({
      where: { id: current.id },
      data: {
        email: parsed.data.email,
        name: parsed.data.name,
        passwordHash,
        isGuest: false,
        ...consents,
      },
    });
    return json({ user: toPublicUser(user) });
  }

  const user = await prisma.user.create({
    data: {
      email: parsed.data.email,
      name: parsed.data.name,
      passwordHash,
      isGuest: false,
      ...consents,
    },
  });
  await createSession(user.id);
  return json({ user: toPublicUser(user) }, 201);
}
