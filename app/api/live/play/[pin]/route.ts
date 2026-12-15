import { readBuzzerToken } from "@/lib/live/access";
import { playerSnapshot } from "@/lib/live/room";
import { json, jsonError } from "@/lib/http";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export async function GET(request: Request, context: { params: Promise<{ pin: string }> }) {
  const { pin } = await context.params;
  const token = await readBuzzerToken(request, pin);
  const bucket = token ? token.slice(0, 12) : "anon";
  if (!rateLimit(`${clientKey(request, "play")}:${pin}:${bucket}`, 90, 60_000)) {
    return jsonError("RATE_LIMITED", 429);
  }
  const result = await playerSnapshot(pin, token);
  if (!result.ok) return jsonError(result.error, result.status);
  return json(result.data);
}
