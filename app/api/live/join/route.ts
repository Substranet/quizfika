import { setBuzzerCookie } from "@/lib/live/access";
import { joinRoom } from "@/lib/live/room";
import { json, jsonError, readJson } from "@/lib/http";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { joinRoomSchema } from "@/lib/validators";

export async function POST(request: Request) {
  if (!rateLimit(clientKey(request, "join"), 15, 60_000)) return jsonError("RATE_LIMITED", 429);
  const parsed = joinRoomSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError("INVALID_INPUT", 400);
  const result = await joinRoom(parsed.data);
  if (!result.ok) return jsonError(result.error, result.status);
  await setBuzzerCookie(parsed.data.pin, result.data.token);
  return json(result.data, 201);
}
