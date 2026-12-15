import { requireHost } from "@/lib/live/access";
import { listGames } from "@/lib/live/room";
import { json, jsonError } from "@/lib/http";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const gate = await requireHost();
  if (!gate.ok) return gate.response;
  if (!rateLimit(`${clientKey(request, "games")}:${gate.user.id}`, 60, 60_000)) {
    return jsonError("RATE_LIMITED", 429);
  }
  return json(await listGames(gate.user.id));
}
