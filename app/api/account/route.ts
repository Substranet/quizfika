import { deleteAccount } from "@/lib/account";
import { clearSession, getCurrentUser, toPublicUser } from "@/lib/auth";
import { json, jsonError, readJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { deleteAccountSchema } from "@/lib/validators";

async function requireMember() {
  const user = await getCurrentUser();
  if (!user || user.isGuest) return null;
  return user;
}

function consentView(user: NonNullable<Awaited<ReturnType<typeof requireMember>>>) {
  return {
    ageConfirmedAt: user.ageConfirmedAt?.toISOString() ?? null,
    termsAcceptedAt: user.termsAcceptedAt?.toISOString() ?? null,
    termsVersion: user.termsVersion,
    privacyAckAt: user.privacyAckAt?.toISOString() ?? null,
    privacyVersion: user.privacyVersion,
  };
}

export async function GET() {
  const user = await requireMember();
  if (!user) return jsonError("UNAUTHORIZED", 401);
  return json({ user: toPublicUser(user), consents: consentView(user) });
}

export async function DELETE(request: Request) {
  const user = await requireMember();
  if (!user) return jsonError("UNAUTHORIZED", 401);
  const parsed = deleteAccountSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError("INVALID_INPUT", 400);
  await deleteAccount(prisma, user.id);
  await clearSession();
  return json({ deleted: true });
}
