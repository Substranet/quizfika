import { requireHost } from "@/lib/live/access";
import { deleteQuiz, getQuiz, saveQuiz } from "@/lib/live/room";
import { json, jsonError, readJson } from "@/lib/http";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { quizDraftSchema } from "@/lib/validators";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const gate = await requireHost();
  if (!gate.ok) return gate.response;
  if (!rateLimit(`${clientKey(request, "quiz")}:${gate.user.id}`, 60, 60_000)) {
    return jsonError("RATE_LIMITED", 429);
  }
  const { id } = await context.params;
  const result = await getQuiz(gate.user.id, id);
  if (!result.ok) return jsonError(result.error, result.status);
  return json(result.data);
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const gate = await requireHost();
  if (!gate.ok) return gate.response;
  if (!rateLimit(`${clientKey(request, "quiz-save")}:${gate.user.id}`, 30, 10 * 60_000)) {
    return jsonError("RATE_LIMITED", 429);
  }
  const parsed = quizDraftSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError("INVALID_INPUT", 400);
  const { id } = await context.params;
  const result = await saveQuiz(gate.user.id, id, parsed.data);
  if (!result.ok) return jsonError(result.error, result.status);
  return json(result.data);
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const gate = await requireHost();
  if (!gate.ok) return gate.response;
  if (!rateLimit(`${clientKey(request, "quiz-delete")}:${gate.user.id}`, 20, 10 * 60_000)) {
    return jsonError("RATE_LIMITED", 429);
  }
  const { id } = await context.params;
  const result = await deleteQuiz(gate.user.id, id);
  if (!result.ok) return jsonError(result.error, result.status);
  return json({ deleted: true });
}
