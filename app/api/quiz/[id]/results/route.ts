import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { json, jsonError } from "@/lib/http";
import { getQuizResult } from "@/lib/quiz";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  await connection();
  const user = await getCurrentUser();
  if (!user) return jsonError("UNAUTHORIZED", 401);
  const { id } = await context.params;
  const result = await getQuizResult(id, user.id);
  if (!result.ok) return jsonError(result.error, result.status);
  return json(result.data);
}
