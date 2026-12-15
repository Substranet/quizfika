import type { PrismaClient } from "@prisma/client";
import { legal } from "@/lib/legal";

export type ConsentColumns = {
  ageConfirmedAt: Date;
  termsAcceptedAt: Date;
  termsVersion: string;
  privacyAckAt: Date;
  privacyVersion: string;
};

export function signupConsentWrite(now = new Date()): ConsentColumns {
  return {
    ageConfirmedAt: now,
    termsAcceptedAt: now,
    termsVersion: legal.termsVersion,
    privacyAckAt: now,
    privacyVersion: legal.privacyVersion,
  };
}

export async function acceptLegalTerms(db: PrismaClient, userId: string, now = new Date()) {
  return db.user.update({ where: { id: userId }, data: signupConsentWrite(now) });
}

function iso(value: Date | null): string | null {
  return value ? value.toISOString() : null;
}

export async function exportAccountData(db: PrismaClient, userId: string) {
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user || user.isGuest) return null;

  const [quizzes, games, attempts] = await Promise.all([
    db.quiz.findMany({
      where: { hostId: userId },
      include: { questions: { orderBy: { position: "asc" } } },
      orderBy: { createdAt: "asc" },
    }),
    db.room.findMany({
      where: { hostId: userId },
      include: {
        players: {
          select: { nickname: true, score: true, correctCount: true, removed: true, joinedAt: true },
          orderBy: { joinedAt: "asc" },
        },
      },
      orderBy: { createdAt: "asc" },
    }),
    db.quizAttempt.findMany({
      where: { userId },
      include: { questions: { orderBy: { position: "asc" } } },
      orderBy: { startedAt: "asc" },
    }),
  ]);

  return {
    exportedAt: new Date().toISOString(),
    account: {
      id: user.id,
      email: user.email,
      name: user.name,
      isGuest: user.isGuest,
      createdAt: user.createdAt.toISOString(),
    },
    consents: {
      ageConfirmedAt: iso(user.ageConfirmedAt),
      termsAcceptedAt: iso(user.termsAcceptedAt),
      termsVersion: user.termsVersion,
      privacyAckAt: iso(user.privacyAckAt),
      privacyVersion: user.privacyVersion,
    },
    quizzes: quizzes.map((quiz) => ({
      id: quiz.id,
      title: quiz.title,
      difficulty: quiz.difficulty,
      createdAt: quiz.createdAt.toISOString(),
      updatedAt: quiz.updatedAt.toISOString(),
      questions: quiz.questions.map((question) => ({
        position: question.position,
        prompt: question.prompt,
        options: question.options,
        correctIndex: question.correctIndex,
        timeLimitSec: question.timeLimitSec,
      })),
    })),
    games: games.map((game) => ({
      id: game.id,
      pin: game.pin,
      title: game.title,
      source: game.source,
      category: game.category,
      difficulty: game.difficulty,
      status: game.status,
      createdAt: game.createdAt.toISOString(),
      endedAt: iso(game.endedAt),
      players: game.players.map((player) => ({
        nickname: player.nickname,
        score: player.score,
        correctCount: player.correctCount,
        removed: player.removed,
        joinedAt: player.joinedAt.toISOString(),
      })),
    })),
    results: attempts.map((attempt) => ({
      id: attempt.id,
      category: attempt.category,
      difficulty: attempt.difficulty,
      status: attempt.status,
      score: attempt.score,
      correctCount: attempt.correctCount,
      startedAt: attempt.startedAt.toISOString(),
      completedAt: iso(attempt.completedAt),
    })),
  };
}

export async function deleteAccount(db: PrismaClient, userId: string): Promise<void> {
  await db.$transaction(async (tx) => {
    await tx.room.updateMany({
      where: { quiz: { hostId: userId } },
      data: { quizId: null },
    });
    await tx.room.deleteMany({ where: { hostId: userId } });
    await tx.quiz.deleteMany({ where: { hostId: userId } });
    await tx.quizAttempt.deleteMany({ where: { userId } });
    await tx.session.deleteMany({ where: { userId } });
    await tx.user.delete({ where: { id: userId } });
  });
}
