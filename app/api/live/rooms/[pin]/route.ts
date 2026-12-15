import { requireHost } from "@/lib/live/access";
import { hostAction, hostSnapshot } from "@/lib/live/room";
import type { LiveAction } from "@/lib/live/rules";
import { json, jsonError, readJson } from "@/lib/http";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { roomActionSchema } from "@/lib/validators";

export async function GET(request: Request, context: { params: Promise<{ pin: string }> }) {
  const gate = await requireHost();
  if (!gate.ok) return gate.response;
  const { pin } = await context.params;
  if (!rateLimit(`${clientKey(request, "host")}:${gate.user.id}:${pin}`, 90, 60_000)) {
    return jsonError("RATE_LIMITED", 429);
  }
  const result = await hostSnapshot(gate.user.id, pin);
  if (!result.ok) return jsonError(result.error, result.status);
  return json(result.data);
}

export async function POST(request: Request, context: { params: Promise<{ pin: string }> }) {
  const gate = await requireHost();
  if (!gate.ok) return gate.response;
  const { pin } = await context.params;
  if (!rateLimit(`${clientKey(request, "host-action")}:${gate.user.id}:${pin}`, 60, 60_000)) {
    return jsonError("RATE_LIMITED", 429);
  }
  const parsed = roomActionSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError("INVALID_INPUT", 400);
  const result = await hostAction({
    hostId: gate.user.id,
    pin,
    action: parsed.data.action as LiveAction,
    playerId: parsed.data.playerId,
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return json(result.data);
}
