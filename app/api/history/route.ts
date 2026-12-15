import { connection } from "next/server";
import { getCurrentUser, toPublicUser } from "@/lib/auth";
import { json, jsonError } from "@/lib/http";
import { getHistory } from "@/lib/quiz";

export async function GET() {
  await connection();
  const user = await getCurrentUser();
  if (!user) return jsonError("UNAUTHORIZED", 401);
  const history = await getHistory(user.id);
  return json({ user: toPublicUser(user), ...history });
}
