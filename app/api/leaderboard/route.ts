import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { json, jsonError } from "@/lib/http";
import { getLeaderboard } from "@/lib/quiz";
import { leaderboardQuerySchema } from "@/lib/validators";

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const parsed = leaderboardQuerySchema.safeParse({
    category: url.searchParams.get("category") || undefined,
    difficulty: url.searchParams.get("difficulty") || undefined,
  });
  if (!parsed.success) return jsonError("INVALID_INPUT", 400);

  const user = await getCurrentUser();
  const rows = await getLeaderboard({
    category: parsed.data.category,
    difficulty: parsed.data.difficulty,
    userId: user?.id ?? null,
  });
  return json({ rows });
}
