import { requireHost } from "@/lib/live/access";
import { deleteGame, gameDetail } from "@/lib/live/room";
import { json, jsonError } from "@/lib/http";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const gate = await requireHost();
  if (!gate.ok) return gate.response;
  if (!rateLimit(`${clientKey(request, "game")}:${gate.user.id}`, 60, 60_000)) {
    return jsonError("RATE_LIMITED", 429);
  }
  const { id } = await context.params;
  const result = await gameDetail(gate.user.id, id);
  if (!result.ok) return jsonError(result.error, result.status);
  return json(result.data);
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const gate = await requireHost();
  if (!gate.ok) return gate.response;
  if (!rateLimit(`${clientKey(request, "game-delete")}:${gate.user.id}`, 30, 10 * 60_000)) {
    return jsonError("RATE_LIMITED", 429);
  }
  const { id } = await context.params;
  const result = await deleteGame(gate.user.id, id);
  if (!result.ok) return jsonError(result.error, result.status);
  return json({ deleted: true });
}
