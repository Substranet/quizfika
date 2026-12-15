import type { PrismaClient } from "@prisma/client";

/** Ended live rooms, including their players and answers, are removed after this long. */
export const ROOM_RETENTION_MONTHS = 12;

export function roomRetentionCutoff(now = new Date()): Date {
  const cutoff = new Date(now);
  cutoff.setMonth(cutoff.getMonth() - ROOM_RETENTION_MONTHS);
  return cutoff;
}

/**
 * Deletes ended rooms whose endedAt is older than 12 months.
 * Players, answers, and the room's question snapshot go with the room.
 * Quizzes the host wrote are kept until the host deletes them.
 */
export async function deleteExpiredRooms(db: PrismaClient, now = new Date()): Promise<number> {
  const rooms = await db.room.findMany({
    where: { status: "ended", endedAt: { lt: roomRetentionCutoff(now) } },
    select: { id: true },
  });
  if (rooms.length === 0) return 0;
  const ids = rooms.map((room) => room.id);
  await db.$transaction([
    db.answer.deleteMany({ where: { question: { roomId: { in: ids } } } }),
    db.player.deleteMany({ where: { roomId: { in: ids } } }),
    db.roomQuestion.deleteMany({ where: { roomId: { in: ids } } }),
    db.room.deleteMany({ where: { id: { in: ids } } }),
  ]);
  return ids.length;
}
