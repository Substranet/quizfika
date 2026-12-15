import { exportAccountData } from "@/lib/account";
import { getCurrentUser } from "@/lib/auth";
import { jsonError } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.isGuest) return jsonError("UNAUTHORIZED", 401);
  const data = await exportAccountData(prisma, user.id);
  if (!data) return jsonError("NOT_FOUND", 404);
  return new Response(JSON.stringify(data, null, 2), {
    status: 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": 'attachment; filename="quizfika-mina-uppgifter.json"',
      "cache-control": "no-store",
    },
  });
}
