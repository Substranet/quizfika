import type { Prisma, QuizAnswer, QuizAttempt } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { buildQuiz } from "@/lib/opentdb";
import { gradeChoice, QUESTION_COUNT, summarize, TIMER_MS, trailingStreak } from "@/lib/scoring";
import { shuffle } from "@/lib/shuffle";
import {
  isCategory,
  isDifficulty,
  isQuizSource,
  type Category,
  type Difficulty,
  type HistoryAttempt,
  type AnswerResponse,
  type HistoryBest,
  type LeaderboardRow,
  type PlayState,
  type QuizResult,
  type ReviewQuestion,
} from "@/lib/types";

type AttemptRecord = QuizAttempt & { questions: QuizAnswer[] };

type Failure = { ok: false; error: string; status: number };
type Success<T> = { ok: true; data: T };

function asOptions(value: Prisma.JsonValue): string[] {
  if (!Array.isArray(value)) throw new Error("QUESTION_POOL");
  const options: string[] = [];
  for (const option of value) {
    if (typeof option !== "string") throw new Error("QUESTION_POOL");
    options.push(option);
  }
  return options;
}

function asCategory(value: string): Category {
  if (!isCategory(value)) throw new Error("QUESTION_POOL");
  return value;
}

function asDifficulty(value: string): Difficulty {
  if (!isDifficulty(value)) throw new Error("QUESTION_POOL");
  return value;
}

function toPlayState(attempt: AttemptRecord): PlayState {
  const questions = [...attempt.questions].sort((a, b) => a.position - b.position);
  const current = questions.find((question) => question.isCorrect === null) ?? null;
  const answeredCount = questions.filter((question) => question.isCorrect !== null).length;
  return {
    attemptId: attempt.id,
    category: asCategory(attempt.category),
    difficulty: asDifficulty(attempt.difficulty),
    timed: attempt.timed,
    status: attempt.status === "completed" ? "completed" : "active",
    questionIndex: current ? current.position : Math.max(questions.length - 1, 0),
    total: questions.length,
    answeredCount,
    timerMs: TIMER_MS,
    questionStartedAt: attempt.questionStartedAt.toISOString(),
    serverNow: new Date().toISOString(),
    earnedPoints: questions.filter((question) => question.isCorrect !== null).map((question) => question.points),
    question: current
      ? {
          id: current.id,
          prompt: current.prompt,
          options: asOptions(current.options),
        }
      : null,
  };
}

function toReview(question: QuizAnswer): ReviewQuestion {
  return {
    position: question.position,
    prompt: question.prompt,
    options: asOptions(question.options),
    correctAnswer: question.correctAnswer,
    selectedAnswer: question.selectedAnswer,
    isCorrect: question.isCorrect === true,
    points: question.points,
    speedBonus: question.speedBonus,
    elapsedMs: question.elapsedMs,
  };
}

function toResult(attempt: AttemptRecord): QuizResult {
  const questions = [...attempt.questions].sort((a, b) => a.position - b.position);
  const source = isQuizSource(attempt.source) ? attempt.source : "local";
  return {
    attemptId: attempt.id,
    category: asCategory(attempt.category),
    difficulty: asDifficulty(attempt.difficulty),
    timed: attempt.timed,
    score: attempt.score,
    correctCount: attempt.correctCount,
    total: questions.length,
    totalTimeMs: attempt.totalTimeMs,
    source,
    completedAt: (attempt.completedAt ?? attempt.startedAt).toISOString(),
    questions: questions.map(toReview),
  };
}

async function loadOwned(attemptId: string, userId: string): Promise<AttemptRecord | null> {
  return prisma.quizAttempt.findFirst({
    where: { id: attemptId, userId },
    include: { questions: { orderBy: { position: "asc" } } },
  });
}

export async function startQuiz(input: {
  userId: string;
  category: Category;
  difficulty: Difficulty;
  timed: boolean;
}): Promise<Success<PlayState> | Failure> {
  const built = await buildQuiz(input.category, input.difficulty);
  if (built.items.length < QUESTION_COUNT) {
    return { ok: false, error: "QUESTION_POOL", status: 503 };
  }

  const attempt = await prisma.quizAttempt.create({
    data: {
      userId: input.userId,
      category: input.category,
      difficulty: input.difficulty,
      timed: input.timed,
      source: built.source,
      questionStartedAt: new Date(),
      questions: {
        create: built.items.map((item, position) => ({
          position,
          prompt: item.question,
          options: shuffle([item.correctAnswer, ...item.incorrectAnswers]),
          correctAnswer: item.correctAnswer,
        })),
      },
    },
    include: { questions: { orderBy: { position: "asc" } } },
  });

  return { ok: true, data: toPlayState(attempt) };
}

export async function getPlayState(
  attemptId: string,
  userId: string,
): Promise<Success<PlayState> | Failure> {
  const attempt = await loadOwned(attemptId, userId);
  if (!attempt) return { ok: false, error: "NOT_FOUND", status: 404 };
  return { ok: true, data: toPlayState(attempt) };
}

export async function getQuizResult(
  attemptId: string,
  userId: string,
): Promise<Success<QuizResult> | Failure> {
  const attempt = await loadOwned(attemptId, userId);
  if (!attempt) return { ok: false, error: "NOT_FOUND", status: 404 };
  if (attempt.status !== "completed") {
    return { ok: false, error: "QUIZ_ACTIVE", status: 409 };
  }
  return { ok: true, data: toResult(attempt) };
}

export async function answerQuestion(input: {
  userId: string;
  attemptId: string;
  questionId: string;
  choice: string | null;
}): Promise<Success<AnswerResponse> | Failure> {
  try {
    return await prisma.$transaction(async (tx) => {
      const attempt = await tx.quizAttempt.findFirst({
        where: { id: input.attemptId, userId: input.userId },
        include: { questions: { orderBy: { position: "asc" } } },
      });
      if (!attempt) return { ok: false, error: "NOT_FOUND", status: 404 };
      if (attempt.status !== "active") {
        return { ok: false, error: "QUIZ_FINISHED", status: 409 };
      }

      const current = attempt.questions.find((question) => question.isCorrect === null);
      if (!current || current.id !== input.questionId) {
        return { ok: false, error: "STALE_QUESTION", status: 409 };
      }

      const options = asOptions(current.options);
      if (input.choice !== null && !options.includes(input.choice)) {
        return { ok: false, error: "INVALID_INPUT", status: 400 };
      }

      const graded = gradeChoice({
        correctAnswer: current.correctAnswer,
        choice: input.choice,
        difficulty: asDifficulty(attempt.difficulty),
        elapsedMs: Date.now() - attempt.questionStartedAt.getTime(),
        timed: attempt.timed,
      });
      const answeredAt = new Date();

      const updated = await tx.quizAnswer.updateMany({
        where: { id: current.id, isCorrect: null },
        data: {
          selectedAnswer: input.choice,
          isCorrect: graded.isCorrect,
          points: graded.points,
          speedBonus: graded.speedBonus,
          elapsedMs: graded.elapsedMs,
          answeredAt,
        },
      });
      if (updated.count !== 1) {
        return { ok: false, error: "STALE_QUESTION", status: 409 };
      }

      const scored = attempt.questions.map((question) => {
        if (question.id === current.id) {
          return {
            isCorrect: graded.isCorrect,
            points: graded.points,
            elapsedMs: graded.elapsedMs,
          };
        }
        return {
          isCorrect: question.isCorrect === true,
          points: question.points,
          elapsedMs: question.elapsedMs,
        };
      });
      const unfinished = attempt.questions.some(
        (question) => question.id !== current.id && question.isCorrect === null,
      );

      if (!unfinished) {
        const summary = summarize(scored);
        await tx.quizAttempt.update({
          where: { id: attempt.id },
          data: {
            status: "completed",
            completedAt: answeredAt,
            score: summary.score,
            correctCount: summary.correctCount,
            totalTimeMs: summary.totalTimeMs,
          },
        });
      } else {
        await tx.quizAttempt.update({
          where: { id: attempt.id },
          data: { questionStartedAt: answeredAt },
        });
      }

      const ordered = [...attempt.questions].sort((a, b) => a.position - b.position);
      const streak = trailingStreak(
        ordered.flatMap((question) => {
          if (question.id === current.id) return [graded.isCorrect];
          if (question.isCorrect === null) return [];
          return [question.isCorrect];
        }),
      );

      const fresh = await tx.quizAttempt.findUniqueOrThrow({
        where: { id: attempt.id },
        include: { questions: { orderBy: { position: "asc" } } },
      });
      return {
        ok: true,
        data: {
          ...toPlayState(fresh),
          feedback: {
            questionId: current.id,
            selectedAnswer: input.choice,
            correctAnswer: current.correctAnswer,
            isCorrect: graded.isCorrect,
            points: graded.points,
            speedBonus: graded.speedBonus,
            streak,
          },
        },
      };
    });
  } catch (error) {
    if (error instanceof Error && error.message === "QUESTION_POOL") {
      return { ok: false, error: "QUESTION_POOL", status: 500 };
    }
    throw error;
  }
}

export async function getLeaderboard(input: {
  category?: Category;
  difficulty?: Difficulty;
  userId: string | null;
}): Promise<LeaderboardRow[]> {
  const rows = await prisma.quizAttempt.findMany({
    where: {
      status: "completed",
      ...(input.category ? { category: input.category } : {}),
      ...(input.difficulty ? { difficulty: input.difficulty } : {}),
    },
    orderBy: [{ score: "desc" }, { totalTimeMs: "asc" }, { completedAt: "asc" }],
    take: 25,
    include: { user: { select: { id: true, name: true, isGuest: true } } },
  });

  return rows.flatMap((row, index) => {
    if (!isCategory(row.category) || !isDifficulty(row.difficulty)) return [];
    return [
      {
        rank: index + 1,
        name: row.user.name,
        isGuest: row.user.isGuest,
        isYou: input.userId === row.user.id,
        category: row.category,
        difficulty: row.difficulty,
        score: row.score,
        correctCount: row.correctCount,
        totalTimeMs: row.totalTimeMs,
        completedAt: (row.completedAt ?? row.startedAt).toISOString(),
      },
    ];
  });
}

export async function getHistory(userId: string): Promise<{
  attempts: HistoryAttempt[];
  bests: HistoryBest[];
}> {
  const rows = await prisma.quizAttempt.findMany({
    where: { userId },
    orderBy: { startedAt: "desc" },
    take: 50,
  });

  const attempts: HistoryAttempt[] = rows.flatMap((row) => {
    if (!isCategory(row.category) || !isDifficulty(row.difficulty)) return [];
    return [
      {
        id: row.id,
        category: row.category,
        difficulty: row.difficulty,
        timed: row.timed,
        status: row.status === "completed" ? "completed" : "active",
        score: row.score,
        correctCount: row.correctCount,
        totalTimeMs: row.totalTimeMs,
        startedAt: row.startedAt.toISOString(),
        completedAt: row.completedAt?.toISOString() ?? null,
      },
    ];
  });

  const bestMap = new Map<string, HistoryBest>();
  for (const attempt of attempts) {
    if (attempt.status !== "completed" || !attempt.completedAt) continue;
    const key = `${attempt.category}:${attempt.difficulty}`;
    const current = bestMap.get(key);
    if (!current || attempt.score > current.score) {
      bestMap.set(key, {
        category: attempt.category,
        difficulty: attempt.difficulty,
        score: attempt.score,
        attemptId: attempt.id,
        completedAt: attempt.completedAt,
      });
    }
  }

  return { attempts, bests: [...bestMap.values()] };
}
