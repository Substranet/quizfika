import { deleteExpiredRooms } from "@/lib/live/retention";
import { json, jsonError } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const header = request.headers.get("authorization");
  if (!secret || header !== `Bearer ${secret}`) return jsonError("UNAUTHORIZED", 401);
  const removed = await deleteExpiredRooms(prisma);
  return json({ removed });
}
