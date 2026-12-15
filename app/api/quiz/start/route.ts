import { getCurrentUser } from "@/lib/auth";
import { json, jsonError, readJson } from "@/lib/http";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { startQuiz } from "@/lib/quiz";
import { startQuizSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("UNAUTHORIZED", 401);
  if (!rateLimit(`${clientKey(request, "start")}:${user.id}`, 30, 10 * 60 * 1000)) {
    return jsonError("RATE_LIMITED", 429);
  }

  const parsed = startQuizSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError("INVALID_INPUT", 400);

  const result = await startQuiz({
    userId: user.id,
    category: parsed.data.category,
    difficulty: parsed.data.difficulty,
    timed: parsed.data.timed,
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return json(result.data, 201);
}
