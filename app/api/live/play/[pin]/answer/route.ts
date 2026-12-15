import { readBuzzerToken } from "@/lib/live/access";
import { submitAnswer } from "@/lib/live/room";
import { json, jsonError, readJson } from "@/lib/http";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { liveAnswerSchema } from "@/lib/validators";

export async function POST(request: Request, context: { params: Promise<{ pin: string }> }) {
  const { pin } = await context.params;
  if (!rateLimit(`${clientKey(request, "answer")}:${pin}`, 40, 60_000)) {
    return jsonError("RATE_LIMITED", 429);
  }
  const token = await readBuzzerToken(request, pin);
  if (!token) return jsonError("UNAUTHORIZED", 401);
  const parsed = liveAnswerSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError("INVALID_INPUT", 400);
  const result = await submitAnswer({ pin, token, choiceIndex: parsed.data.choiceIndex });
  if (!result.ok) return jsonError(result.error, result.status);
  return json(result.data);
}
