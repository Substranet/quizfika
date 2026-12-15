import { getCurrentUser } from "@/lib/auth";
import { json, jsonError, readJson } from "@/lib/http";
import { answerQuestion } from "@/lib/quiz";
import { answerSchema } from "@/lib/validators";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return jsonError("UNAUTHORIZED", 401);
  const parsed = answerSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError("INVALID_INPUT", 400);

  const { id } = await context.params;
  const result = await answerQuestion({
    userId: user.id,
    attemptId: id,
    questionId: parsed.data.questionId,
    choice: parsed.data.choice === "" ? null : parsed.data.choice,
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return json(result.data);
}
