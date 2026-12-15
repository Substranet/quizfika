import { connection } from "next/server";
import { getCurrentUser, toPublicUser } from "@/lib/auth";
import { json } from "@/lib/http";

export async function GET() {
  await connection();
  const user = await getCurrentUser();
  return json({ user: user ? toPublicUser(user) : null });
}
