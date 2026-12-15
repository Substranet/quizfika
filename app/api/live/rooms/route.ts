import { requireHost } from "@/lib/live/access";
import { createRoom } from "@/lib/live/room";
import { json, jsonError, readJson } from "@/lib/http";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { createRoomSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const gate = await requireHost();
  if (!gate.ok) return gate.response;
  if (!rateLimit(`${clientKey(request, "room-create")}:${gate.user.id}`, 20, 10 * 60_000)) {
    return jsonError("RATE_LIMITED", 429);
  }
  const parsed = createRoomSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError("INVALID_INPUT", 400);
  const result = await createRoom({ hostId: gate.user.id, ...parsed.data });
  if (!result.ok) return jsonError(result.error, result.status);
  return json(result.data, 201);
}
