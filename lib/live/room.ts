import { createHash, randomBytes, randomInt } from "node:crypto";
import type { Prisma, PrismaClient } from "@prisma/client";
import { en, sv } from "@/lib/messages";
import { resultsCsv } from "@/lib/live/csv";
import { projectHostView, projectPlayerView } from "@/lib/live/project";
import {
  ANSWER_GRACE_MS,
  MAX_PLAYERS,
  dealOptions,
  isPin,
  randomPin,
  screenNickname,
  stepLive,
  type LiveAction,
  type LiveState,
} from "@/lib/live/rules";
import type { GameDetail, GameSummary, HostView, PlayerView, ProjectInput, QuizDetail, QuizSummary } from "@/lib/live/types";
import { prisma } from "@/lib/prisma";
import { selectLocalQuestions } from "@/lib/questions";
import { gradeChoice } from "@/lib/scoring";
import { siteLocale } from "@/lib/site";
import { isDifficulty, type Category, type Difficulty } from "@/lib/types";

type Tx = Prisma.TransactionClient;

const roomInclude = {
  questions: {
    orderBy: { position: "asc" as const },
    include: { answers: true },
  },
  players: { orderBy: { joinedAt: "asc" as const } },
} satisfies Prisma.RoomInclude;

type LoadedRoom = Prisma.RoomGetPayload<{ include: typeof roomInclude }>;

export type LiveFailure = { ok: false; error: string; status: number };

function fail(error: string, status: number): LiveFailure {
  return { ok: false, error, status };
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function readOptions(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function asPhase(value: string): ProjectInput["phase"] {
  if (value === "question" || value === "reveal" || value === "ended") return value;
  return "lobby";
}

function asDifficulty(value: string): Difficulty {
  return isDifficulty(value) ? value : "medium";
}

function copy() {
  return siteLocale() === "en" ? en : sv;
}

function toProject(room: LoadedRoom, now = Date.now()): ProjectInput {
  return {
    id: room.id,
    pin: room.pin,
    title: room.title,
    phase: asPhase(room.status),
    locked: room.locked,
    source: room.source === "bank" ? "bank" : "quiz",
    category: room.category,
    difficulty: room.difficulty,
    index: room.currentIndex,
    startedAt: room.questionStartedAt?.toISOString() ?? null,
    endedAt: room.endedAt?.toISOString() ?? null,
    serverNow: new Date(now).toISOString(),
    questions: room.questions.map((question) => ({
      position: question.position,
      prompt: question.prompt,
      options: readOptions(question.options),
      correctIndex: question.correctIndex,
      timeLimitSec: question.timeLimitSec,
    })),
    players: room.players.map((player) => ({
      id: player.id,
      nickname: player.nickname,
      score: player.score,
      correctCount: player.correctCount,
      removed: player.removed,
    })),
    answers: room.questions.flatMap((question) =>
      question.answers.map((answer) => ({
        playerId: answer.playerId,
        position: question.position,
        choiceIndex: answer.choiceIndex,
        isCorrect: answer.isCorrect,
        points: answer.points,
        speedBonus: answer.speedBonus,
        elapsedMs: answer.elapsedMs,
      })),
    ),
  };
}

function isUnique(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  );
}

async function closeUnanswered(
  tx: Tx,
  questionId: string,
  active: { id: string }[],
  already: Set<string>,
  elapsedMs: number,
) {
  const missing = active.filter((player) => !already.has(player.id));
  for (const player of missing) {
    try {
      await tx.answer.create({
        data: {
          playerId: player.id,
          questionId,
          choiceIndex: null,
          isCorrect: false,
          points: 0,
          speedBonus: 0,
          elapsedMs,
        },
      });
    } catch (error) {
      if (!isUnique(error)) throw error;
    }
  }
}

export async function advanceRoom(roomId: string, now = Date.now()) {
  await prisma.$transaction(async (tx) => {
    const room = await tx.room.findUnique({ where: { id: roomId }, include: roomInclude });
    if (!room || room.status !== "question" || !room.questionStartedAt) return;
    const question = room.questions.find((item) => item.position === room.currentIndex);
    if (!question) return;
    const active = room.players.filter((player) => !player.removed);
    const activeIds = new Set(active.map((player) => player.id));
    const answered = question.answers.filter((answer) => activeIds.has(answer.playerId));
    const state: LiveState = {
      phase: "question",
      questionCount: room.questions.length,
      index: room.currentIndex,
      startedAt: room.questionStartedAt.getTime(),
      timeLimitMs: question.timeLimitSec * 1000,
      answered: answered.length,
      players: active.length,
      locked: room.locked,
    };
    const stepped = stepLive(state, "tick", now);
    if (!stepped.ok || !stepped.revealQuestion) return;
    const won = await tx.room.updateMany({
      where: { id: room.id, status: "question", currentIndex: room.currentIndex },
      data: { status: "reveal" },
    });
    if (won.count !== 1) return;
    await closeUnanswered(
      tx,
      question.id,
      active,
      new Set(answered.map((answer) => answer.playerId)),
      question.timeLimitSec * 1000,
    );
  });
}

async function freshHost(roomId: string, now = Date.now()): Promise<HostView> {
  const fresh = await prisma.room.findUniqueOrThrow({ where: { id: roomId }, include: roomInclude });
  return projectHostView(toProject(fresh, now));
}

async function freshPlayer(roomId: string, playerId: string, now = Date.now()): Promise<PlayerView> {
  const fresh = await prisma.room.findUniqueOrThrow({ where: { id: roomId }, include: roomInclude });
  return projectPlayerView(toProject(fresh, now), playerId);
}

export async function hostSnapshot(hostId: string, pin: string): Promise<{ ok: true; data: HostView } | LiveFailure> {
  const room = await prisma.room.findUnique({ where: { pin }, select: { id: true, hostId: true } });
  if (!room) return fail("PIN_NOT_FOUND", 404);
  if (room.hostId !== hostId) return fail("NOT_HOST", 403);
  await advanceRoom(room.id);
  return { ok: true, data: await freshHost(room.id) };
}

export async function playerSnapshot(
  pin: string,
  token: string | null,
): Promise<{ ok: true; data: PlayerView } | LiveFailure> {
  if (!isPin(pin)) return fail("PIN_NOT_FOUND", 404);
  if (!token) {
    const exists = await prisma.room.findUnique({ where: { pin }, select: { id: true } });
    if (!exists) return fail("PIN_NOT_FOUND", 404);
    return fail("UNAUTHORIZED", 401);
  }
  const room = await prisma.room.findUnique({
    where: { pin },
    include: { players: { where: { tokenHash: hashToken(token) }, select: { id: true, removed: true } } },
  });
  if (!room) return fail("PIN_NOT_FOUND", 404);
  const player = room.players[0];
  if (!player) return fail("UNAUTHORIZED", 401);
  if (player.removed) return fail("PLAYER_REMOVED", 403);
  await advanceRoom(room.id);
  return { ok: true, data: await freshPlayer(room.id, player.id) };
}

export async function joinRoom(input: {
  pin: string;
  nickname: string;
}): Promise<{ ok: true; data: { token: string; view: PlayerView } } | LiveFailure> {
  if (!isPin(input.pin)) return fail("PIN_NOT_FOUND", 404);
  const screened = screenNickname(input.nickname);
  if (!screened.ok) return fail(screened.error, 400);
  const issued = { token: randomBytes(32).toString("base64url"), tokenHash: "" };
  issued.tokenHash = hashToken(issued.token);
  try {
    const created = await prisma.$transaction(async (tx) => {
      const room = await tx.room.findUnique({ where: { pin: input.pin }, include: { players: true } });
      if (!room) return fail("PIN_NOT_FOUND", 404);
      if (room.status === "ended") return fail("ROOM_ENDED", 409);
      if (room.locked) return fail("ROOM_LOCKED", 409);
      const active = room.players.filter((player) => !player.removed);
      if (active.length >= MAX_PLAYERS) return fail("ROOM_FULL", 409);
      if (active.some((player) => player.nicknameKey === screened.key)) return fail("NICKNAME_TAKEN", 409);
      const player = await tx.player.create({
        data: {
          roomId: room.id,
          nickname: screened.nickname,
          nicknameKey: screened.key,
          tokenHash: issued.tokenHash,
        },
      });
      return { ok: true as const, roomId: room.id, playerId: player.id };
    });
    if (!created.ok) return created;
    return {
      ok: true,
      data: { token: issued.token, view: await freshPlayer(created.roomId, created.playerId) },
    };
  } catch (error) {
    if (isUnique(error)) return fail("NICKNAME_TAKEN", 409);
    throw error;
  }
}

export async function submitAnswer(input: {
  pin: string;
  token: string;
  choiceIndex: number;
  now?: number;
}): Promise<{ ok: true; data: PlayerView } | LiveFailure> {
  const now = input.now ?? Date.now();
  const tokenHash = hashToken(input.token);
  try {
    const result = await prisma.$transaction(async (tx) => {
      const room = await tx.room.findUnique({ where: { pin: input.pin }, include: roomInclude });
      if (!room) return fail("PIN_NOT_FOUND", 404);
      const player = room.players.find((item) => item.tokenHash === tokenHash);
      if (!player) return fail("UNAUTHORIZED", 401);
      if (player.removed) return fail("PLAYER_REMOVED", 403);
      if (room.status !== "question" || !room.questionStartedAt) return fail("ANSWERS_LOCKED", 409);
      const question = room.questions.find((item) => item.position === room.currentIndex);
      if (!question) return fail("ANSWERS_LOCKED", 409);
      if (question.answers.some((answer) => answer.playerId === player.id)) return fail("ALREADY_ANSWERED", 409);
      const limit = question.timeLimitSec * 1000;
      const elapsed = now - room.questionStartedAt.getTime();
      if (elapsed > limit + ANSWER_GRACE_MS) return fail("ANSWERS_LOCKED", 409);
      const options = readOptions(question.options);
      if (input.choiceIndex < 0 || input.choiceIndex >= options.length) return fail("INVALID_INPUT", 400);
      const graded = gradeChoice({
        correctAnswer: String(question.correctIndex),
        choice: String(input.choiceIndex),
        difficulty: asDifficulty(question.difficulty),
        elapsedMs: elapsed,
        timed: true,
        timerMs: limit,
      });
      await tx.answer.create({
        data: {
          playerId: player.id,
          questionId: question.id,
          choiceIndex: input.choiceIndex,
          isCorrect: graded.isCorrect,
          points: graded.points,
          speedBonus: graded.speedBonus,
          elapsedMs: graded.elapsedMs,
        },
      });
      await tx.player.update({
        where: { id: player.id },
        data: {
          score: { increment: graded.points },
          correctCount: { increment: graded.isCorrect ? 1 : 0 },
        },
      });
      const active = room.players.filter((item) => !item.removed);
      const activeIds = new Set(active.map((item) => item.id));
      const answered = new Set(
        question.answers.filter((answer) => activeIds.has(answer.playerId)).map((answer) => answer.playerId),
      );
      answered.add(player.id);
      const state: LiveState = {
        phase: "question",
        questionCount: room.questions.length,
        index: room.currentIndex,
        startedAt: room.questionStartedAt.getTime(),
        timeLimitMs: limit,
        answered: answered.size,
        players: active.length,
        locked: room.locked,
      };
      const stepped = stepLive(state, "tick", now);
      if (stepped.ok && stepped.revealQuestion) {
        const won = await tx.room.updateMany({
          where: { id: room.id, status: "question", currentIndex: room.currentIndex },
          data: { status: "reveal" },
        });
        if (won.count === 1) await closeUnanswered(tx, question.id, active, answered, limit);
      }
      return { ok: true as const, roomId: room.id, playerId: player.id };
    });
    if (!result.ok) return result;
    return { ok: true, data: await freshPlayer(result.roomId, result.playerId, now) };
  } catch (error) {
    if (isUnique(error)) return fail("ALREADY_ANSWERED", 409);
    throw error;
  }
}

function stateFrom(room: LoadedRoom): LiveState {
  const active = room.players.filter((player) => !player.removed);
  const question = room.questions.find((item) => item.position === room.currentIndex);
  const activeIds = new Set(active.map((player) => player.id));
  const answered = question
    ? question.answers.filter((answer) => activeIds.has(answer.playerId)).length
    : 0;
  return {
    phase: asPhase(room.status),
    questionCount: room.questions.length,
    index: room.currentIndex,
    startedAt: room.questionStartedAt?.getTime() ?? null,
    timeLimitMs: (question?.timeLimitSec ?? room.defaultTimeSec) * 1000,
    answered,
    players: active.length,
    locked: room.locked,
  };
}

export async function hostAction(input: {
  hostId: string;
  pin: string;
  action: LiveAction;
  playerId?: string;
  now?: number;
}): Promise<{ ok: true; data: HostView } | LiveFailure> {
  const now = input.now ?? Date.now();
  const result = await prisma.$transaction(async (tx) => {
    const room = await tx.room.findUnique({ where: { pin: input.pin }, include: roomInclude });
    if (!room) return fail("PIN_NOT_FOUND", 404);
    if (room.hostId !== input.hostId) return fail("NOT_HOST", 403);

    if (input.action === "kick") {
      if (!input.playerId) return fail("INVALID_INPUT", 400);
      if (room.status === "ended") return fail("ROOM_ENDED", 409);
      const player = room.players.find((item) => item.id === input.playerId && !item.removed);
      if (!player) return fail("NOT_FOUND", 404);
      await tx.player.update({
        where: { id: player.id },
        data: { removed: true, nicknameKey: `removed:${player.id}` },
      });
      if (room.status === "question" && room.questionStartedAt) {
        const question = room.questions.find((item) => item.position === room.currentIndex);
        const active = room.players.filter((item) => !item.removed && item.id !== player.id);
        if (question) {
          const activeIds = new Set(active.map((item) => item.id));
          const answeredIds = new Set(
            question.answers.filter((answer) => activeIds.has(answer.playerId)).map((answer) => answer.playerId),
          );
          const stepped = stepLive(
            {
              phase: "question",
              questionCount: room.questions.length,
              index: room.currentIndex,
              startedAt: room.questionStartedAt.getTime(),
              timeLimitMs: question.timeLimitSec * 1000,
              answered: answeredIds.size,
              players: active.length,
              locked: room.locked,
            },
            "tick",
            now,
          );
          if (stepped.ok && stepped.revealQuestion) {
            const won = await tx.room.updateMany({
              where: { id: room.id, status: "question", currentIndex: room.currentIndex },
              data: { status: "reveal" },
            });
            if (won.count === 1) {
              await closeUnanswered(tx, question.id, active, answeredIds, question.timeLimitSec * 1000);
            }
          }
        }
      }
      return { ok: true as const, roomId: room.id };
    }

    const limitFor = (position: number) =>
      (room.questions.find((item) => item.position === position)?.timeLimitSec ?? room.defaultTimeSec) * 1000;
    const stepped = stepLive(stateFrom(room), input.action, now, {
      timeLimitMs: input.action === "start" ? limitFor(0) : input.action === "next" ? limitFor(room.currentIndex + 1) : undefined,
    });
    if (!stepped.ok) return fail(stepped.error, 409);
    const unchanged =
      stepped.state.phase === asPhase(room.status) &&
      stepped.state.locked === room.locked &&
      stepped.state.index === room.currentIndex &&
      !stepped.revealQuestion;
    if (unchanged) return { ok: true as const, roomId: room.id };

    const enteringQuestion = input.action === "start" || (input.action === "next" && stepped.state.phase === "question");
    const won = await tx.room.updateMany({
      where: { id: room.id, status: room.status, currentIndex: room.currentIndex },
      data: {
        status: stepped.state.phase,
        locked: stepped.state.locked,
        currentIndex: stepped.state.index,
        questionStartedAt: enteringQuestion ? new Date(now) : undefined,
        endedAt: stepped.state.phase === "ended" ? new Date(now) : undefined,
      },
    });
    if (won.count !== 1) return fail("BAD_PHASE", 409);
    if (stepped.revealQuestion) {
      const question = room.questions.find((item) => item.position === room.currentIndex);
      const active = room.players.filter((item) => !item.removed);
      if (question) {
        const activeIds = new Set(active.map((item) => item.id));
        await closeUnanswered(
          tx,
          question.id,
          active,
          new Set(question.answers.filter((answer) => activeIds.has(answer.playerId)).map((answer) => answer.playerId)),
          question.timeLimitSec * 1000,
        );
      }
    }
    return { ok: true as const, roomId: room.id };
  });
  if (!result.ok) return result;
  return { ok: true, data: await freshHost(result.roomId, now) };
}

async function allocatePin(): Promise<string | null> {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const pin = randomPin((max) => randomInt(0, max));
    const existing = await prisma.room.findUnique({ where: { pin }, select: { id: true } });
    if (!existing) return pin;
  }
  return null;
}

function packQuestion(input: {
  position: number;
  prompt: string;
  options: string[];
  correctIndex: number;
  difficulty: string;
  timeLimitSec: number;
}) {
  const dealt = dealOptions(input.options, input.correctIndex);
  return {
    position: input.position,
    prompt: input.prompt,
    options: dealt.options,
    correctIndex: dealt.correctIndex,
    difficulty: input.difficulty,
    timeLimitSec: input.timeLimitSec,
  };
}

export async function createRoom(input: {
  hostId: string;
  source: "quiz";
  quizId: string;
  defaultTimeSec?: number;
} | {
  hostId: string;
  source: "bank";
  category: Category;
  difficulty: Difficulty;
  count: number;
  defaultTimeSec?: number;
}): Promise<{ ok: true; data: { id: string; pin: string } } | LiveFailure> {
  const seconds = input.defaultTimeSec ?? 20;
  const pin = await allocatePin();
  if (!pin) return fail("REQUEST_FAILED", 500);

  if (input.source === "quiz") {
    const quiz = await prisma.quiz.findUnique({
      where: { id: input.quizId },
      include: { questions: { orderBy: { position: "asc" } } },
    });
    if (!quiz || quiz.hostId !== input.hostId) return fail("NOT_FOUND", 404);
    if (quiz.questions.length === 0) return fail("QUIZ_EMPTY", 400);
    const room = await prisma.room.create({
      data: {
        pin,
        hostId: input.hostId,
        quizId: quiz.id,
        title: quiz.title,
        source: "quiz",
        difficulty: quiz.difficulty,
        defaultTimeSec: seconds,
        questions: {
          create: quiz.questions.map((question) =>
            packQuestion({
              position: question.position,
              prompt: question.prompt,
              options: readOptions(question.options),
              correctIndex: question.correctIndex,
              difficulty: quiz.difficulty,
              timeLimitSec: question.timeLimitSec ?? seconds,
            }),
          ),
        },
      },
    });
    return { ok: true, data: { id: room.id, pin: room.pin } };
  }

  const picked = selectLocalQuestions(
    input.category,
    input.difficulty,
    input.count,
    new Set(),
    Math.random,
    siteLocale(),
  );
  if (picked.length < input.count) return fail("QUESTION_POOL", 409);
  const messages = copy();
  const room = await prisma.room.create({
    data: {
      pin,
      hostId: input.hostId,
      title: `${messages.categories[input.category]} · ${messages.difficulties[input.difficulty]}`,
      source: "bank",
      category: input.category,
      difficulty: input.difficulty,
      defaultTimeSec: seconds,
      questions: {
        create: picked.map((question, position) =>
          packQuestion({
            position,
            prompt: question.question,
            options: [question.correctAnswer, ...question.incorrectAnswers],
            correctIndex: 0,
            difficulty: input.difficulty,
            timeLimitSec: seconds,
          }),
        ),
      },
    },
  });
  return { ok: true, data: { id: room.id, pin: room.pin } };
}

function toQuizDetail(quiz: {
  id: string;
  title: string;
  difficulty: string;
  questions: {
    id: string;
    prompt: string;
    options: Prisma.JsonValue;
    correctIndex: number;
    timeLimitSec: number | null;
  }[];
}): QuizDetail {
  return {
    id: quiz.id,
    title: quiz.title,
    difficulty: quiz.difficulty,
    questions: quiz.questions.map((question) => ({
      id: question.id,
      prompt: question.prompt,
      options: readOptions(question.options),
      correctIndex: question.correctIndex,
      timeLimitSec: question.timeLimitSec,
    })),
  };
}

export async function listQuizzes(hostId: string): Promise<QuizSummary[]> {
  const quizzes = await prisma.quiz.findMany({
    where: { hostId },
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { questions: true } } },
  });
  return quizzes.map((quiz) => ({
    id: quiz.id,
    title: quiz.title,
    difficulty: quiz.difficulty,
    questionCount: quiz._count.questions,
    updatedAt: quiz.updatedAt.toISOString(),
  }));
}

export async function getQuiz(hostId: string, quizId: string): Promise<{ ok: true; data: QuizDetail } | LiveFailure> {
  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    include: { questions: { orderBy: { position: "asc" } } },
  });
  if (!quiz || quiz.hostId !== hostId) return fail("NOT_FOUND", 404);
  return { ok: true, data: toQuizDetail(quiz) };
}

export async function saveQuiz(
  hostId: string,
  quizId: string | null,
  draft: {
    title: string;
    difficulty: Difficulty;
    questions: {
      prompt: string;
      options: [string, string, string, string];
      correctIndex: number;
      timeLimitSec?: number | null;
    }[];
  },
): Promise<{ ok: true; data: QuizDetail } | LiveFailure> {
  const questions = draft.questions.map((question, position) => ({
    position,
    prompt: question.prompt,
    options: [...question.options],
    correctIndex: question.correctIndex,
    timeLimitSec: question.timeLimitSec ?? null,
  }));
  if (!quizId) {
    const created = await prisma.quiz.create({
      data: {
        hostId,
        title: draft.title,
        difficulty: draft.difficulty,
        questions: { create: questions },
      },
      include: { questions: { orderBy: { position: "asc" } } },
    });
    return { ok: true, data: toQuizDetail(created) };
  }
  const existing = await prisma.quiz.findUnique({ where: { id: quizId }, select: { hostId: true } });
  if (!existing || existing.hostId !== hostId) return fail("NOT_FOUND", 404);
  const updated = await prisma.$transaction(async (tx) => {
    await tx.question.deleteMany({ where: { quizId } });
    return tx.quiz.update({
      where: { id: quizId },
      data: {
        title: draft.title,
        difficulty: draft.difficulty,
        questions: { create: questions },
      },
      include: { questions: { orderBy: { position: "asc" } } },
    });
  });
  return { ok: true, data: toQuizDetail(updated) };
}

export async function deleteQuiz(
  hostId: string,
  quizId: string,
  db: PrismaClient = prisma,
): Promise<{ ok: true } | LiveFailure> {
  const existing = await db.quiz.findUnique({ where: { id: quizId }, select: { hostId: true } });
  if (!existing || existing.hostId !== hostId) return fail("NOT_FOUND", 404);
  await db.quiz.delete({ where: { id: quizId } });
  return { ok: true };
}

/** Removes the room. A game that is still live ends because the room is gone. */
export async function deleteGame(
  hostId: string,
  roomId: string,
  db: PrismaClient = prisma,
): Promise<{ ok: true } | LiveFailure> {
  const room = await db.room.findUnique({ where: { id: roomId }, select: { hostId: true } });
  if (!room) return fail("NOT_FOUND", 404);
  if (room.hostId !== hostId) return fail("NOT_HOST", 403);
  await db.room.delete({ where: { id: roomId } });
  return { ok: true };
}

export async function listGames(hostId: string): Promise<GameSummary[]> {
  const rooms = await prisma.room.findMany({
    where: { hostId },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { questions: true } },
      players: { where: { removed: false }, select: { id: true } },
    },
  });
  return rooms.map((room) => ({
    id: room.id,
    pin: room.pin,
    title: room.title,
    status: asPhase(room.status),
    playerCount: room.players.length,
    questionCount: room._count.questions,
    createdAt: room.createdAt.toISOString(),
    endedAt: room.endedAt?.toISOString() ?? null,
  }));
}

export async function gameDetail(hostId: string, roomId: string): Promise<{ ok: true; data: GameDetail } | LiveFailure> {
  const room = await prisma.room.findUnique({ where: { id: roomId }, include: roomInclude });
  if (!room || room.hostId !== hostId) return fail("NOT_FOUND", 404);
  const nicknames = new Map(room.players.map((player) => [player.id, player.nickname]));
  const detail: GameDetail = {
    id: room.id,
    pin: room.pin,
    title: room.title,
    status: asPhase(room.status),
    source: room.source === "bank" ? "bank" : "quiz",
    category: room.category,
    difficulty: room.difficulty,
    createdAt: room.createdAt.toISOString(),
    endedAt: room.endedAt?.toISOString() ?? null,
    players: [...room.players]
      .sort((a, b) => b.score - a.score || a.nickname.localeCompare(b.nickname, "sv"))
      .map((player) => ({
        id: player.id,
        nickname: player.nickname,
        score: player.score,
        correctCount: player.correctCount,
        removed: player.removed,
      })),
    questions: room.questions.map((question) => ({
      position: question.position,
      prompt: question.prompt,
      options: readOptions(question.options),
      correctIndex: question.correctIndex,
      answers: question.answers.map((answer) => ({
        playerId: answer.playerId,
        nickname: nicknames.get(answer.playerId) ?? "",
        choiceIndex: answer.choiceIndex,
        isCorrect: answer.isCorrect,
        points: answer.points,
        speedBonus: answer.speedBonus,
        elapsedMs: answer.elapsedMs,
      })),
    })),
  };
  return { ok: true, data: detail };
}

export async function gameCsv(hostId: string, roomId: string): Promise<{ ok: true; csv: string; pin: string } | LiveFailure> {
  const detail = await gameDetail(hostId, roomId);
  if (!detail.ok) return detail;
  const csv = resultsCsv({
    players: detail.data.players,
    questions: detail.data.questions,
    answers: detail.data.questions.flatMap((question) =>
      question.answers.map((answer) => ({
        nickname: answer.nickname,
        position: question.position,
        choiceIndex: answer.choiceIndex,
        isCorrect: answer.isCorrect,
        points: answer.points,
        speedBonus: answer.speedBonus,
        elapsedMs: answer.elapsedMs,
      })),
    ),
  });
  return { ok: true, csv, pin: detail.data.pin };
}
