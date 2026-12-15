import { z } from "zod";
import { createSession, toPublicUser } from "@/lib/auth";
import { json, jsonError, readJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { nicknameSchema } from "@/lib/validators";

const bodySchema = z.object({ nickname: nicknameSchema });

export async function POST(request: Request) {
  if (!rateLimit(clientKey(request, "guest"), 30, 10 * 60 * 1000)) {
    return jsonError("RATE_LIMITED", 429);
  }
  const parsed = bodySchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError("INVALID_NICKNAME", 400);

  const user = await prisma.user.create({
    data: { name: parsed.data.nickname, isGuest: true },
  });
  await createSession(user.id);
  return json({ user: toPublicUser(user) }, 201);
}
