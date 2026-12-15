import { requireHost } from "@/lib/live/access";
import { deleteExpiredRooms } from "@/lib/live/retention";
import { listQuizzes, saveQuiz } from "@/lib/live/room";
import { json, jsonError, readJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { quizDraftSchema } from "@/lib/validators";

export async function GET(request: Request) {
  const gate = await requireHost();
  if (!gate.ok) return gate.response;
  if (!rateLimit(`${clientKey(request, "quizzes")}:${gate.user.id}`, 60, 60_000)) {
    return jsonError("RATE_LIMITED", 429);
  }
  await deleteExpiredRooms(prisma).catch(() => 0);
  return json(await listQuizzes(gate.user.id));
}

export async function POST(request: Request) {
  const gate = await requireHost();
  if (!gate.ok) return gate.response;
  if (!rateLimit(`${clientKey(request, "quiz-save")}:${gate.user.id}`, 30, 10 * 60_000)) {
    return jsonError("RATE_LIMITED", 429);
  }
  const parsed = quizDraftSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError("INVALID_INPUT", 400);
  const result = await saveQuiz(gate.user.id, null, parsed.data);
  if (!result.ok) return jsonError(result.error, result.status);
  return json(result.data, 201);
}
