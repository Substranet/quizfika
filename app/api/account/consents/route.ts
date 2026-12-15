import { acceptLegalTerms } from "@/lib/account";
import { getCurrentUser, toPublicUser } from "@/lib/auth";
import { json, jsonError, readJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { consentErrorCode, legalAcceptSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.isGuest) return jsonError("UNAUTHORIZED", 401);
  const parsed = legalAcceptSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(consentErrorCode(parsed.error) ?? "INVALID_INPUT", 400);
  const updated = await acceptLegalTerms(prisma, user.id);
  return json({ user: toPublicUser(updated) });
}
