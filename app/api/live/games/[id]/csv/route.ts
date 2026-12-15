import { requireHost } from "@/lib/live/access";
import { gameCsv } from "@/lib/live/room";
import { jsonError } from "@/lib/http";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const gate = await requireHost();
  if (!gate.ok) return gate.response;
  if (!rateLimit(`${clientKey(request, "csv")}:${gate.user.id}`, 30, 10 * 60_000)) {
    return jsonError("RATE_LIMITED", 429);
  }
  const { id } = await context.params;
  const result = await gameCsv(gate.user.id, id);
  if (!result.ok) return jsonError(result.error, result.status);
  return new Response(result.csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="quizfika-${result.pin}.csv"`,
      "cache-control": "no-store",
    },
  });
}
