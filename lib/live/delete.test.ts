import { execSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { rmSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { deleteGame, deleteQuiz } from "@/lib/live/room";

const file = "/tmp/quizfika-delete-test.db";
const url = `file:${file}`;
let db: PrismaClient;

beforeAll(() => {
  rmSync(file, { force: true });
  execSync("npx prisma db push --skip-generate --accept-data-loss", {
    cwd: process.cwd(),
    env: { ...process.env, DATABASE_URL: url },
    stdio: "pipe",
  });
  db = new PrismaClient({ datasources: { db: { url } } });
});

afterAll(async () => {
  await db.$disconnect();
  rmSync(file, { force: true });
});

async function seedLiveGame() {
  const suffix = randomBytes(4).toString("hex");
  const host = await db.user.create({
    data: { name: "Host", email: `host-${suffix}@quizfika.test` },
  });
  const other = await db.user.create({
    data: { name: "Other", email: `other-${suffix}@quizfika.test` },
  });
  const quiz = await db.quiz.create({
    data: {
      hostId: host.id,
      title: "Fika",
      questions: {
        create: {
          position: 0,
          prompt: "Vilken är huvudstaden?",
          options: ["Oslo", "Stockholm", "Malmö", "Uppsala"],
          correctIndex: 1,
        },
      },
    },
  });
  const room = await db.room.create({
    data: {
      pin: suffix.slice(0, 6).padEnd(6, "0"),
      hostId: host.id,
      quizId: quiz.id,
      title: "Fikalaget",
      source: "quiz",
      status: "question",
      questions: {
        create: {
          position: 0,
          prompt: "Vilken är huvudstaden?",
          options: ["Oslo", "Stockholm", "Malmö", "Uppsala"],
          correctIndex: 1,
          difficulty: "easy",
          timeLimitSec: 20,
        },
      },
      players: {
        create: {
          nickname: "Maja",
          nicknameKey: `maja-${suffix}`,
          tokenHash: `token-${suffix}`,
        },
      },
    },
    include: { questions: true, players: true },
  });
  const question = room.questions[0];
  const player = room.players[0];
  if (!question || !player) throw new Error("seed failed");
  await db.answer.create({
    data: {
      playerId: player.id,
      questionId: question.id,
      choiceIndex: 1,
      isCorrect: true,
      points: 150,
      speedBonus: 40,
    },
  });
  return { host, other, quiz, room, question, player };
}

describe("deleteGame", () => {
  it("refuses another host and a missing room", async () => {
    const { host, other, room } = await seedLiveGame();
    const forbidden = await deleteGame(other.id, room.id, db);
    expect(forbidden).toEqual({ ok: false, error: "NOT_HOST", status: 403 });
    expect(await db.room.findUnique({ where: { id: room.id } })).not.toBeNull();
    expect(await deleteGame(host.id, "missing-room", db)).toEqual({
      ok: false,
      error: "NOT_FOUND",
      status: 404,
    });
  });

  it("deletes a live game and cascades players, answers, and room questions", async () => {
    const { host, room, question, player } = await seedLiveGame();
    expect(room.status).toBe("question");
    const result = await deleteGame(host.id, room.id, db);
    expect(result).toEqual({ ok: true });
    expect(await db.room.findUnique({ where: { id: room.id } })).toBeNull();
    expect(await db.player.findUnique({ where: { id: player.id } })).toBeNull();
    expect(await db.roomQuestion.findUnique({ where: { id: question.id } })).toBeNull();
    expect(await db.answer.count({ where: { playerId: player.id } })).toBe(0);
  });
});

describe("deleteQuiz", () => {
  it("removes the quiz questions and keeps the played game snapshot", async () => {
    const { host, quiz, room, question } = await seedLiveGame();
    const result = await deleteQuiz(host.id, quiz.id, db);
    expect(result).toEqual({ ok: true });
    expect(await db.quiz.findUnique({ where: { id: quiz.id } })).toBeNull();
    expect(await db.question.count({ where: { quizId: quiz.id } })).toBe(0);
    const kept = await db.room.findUnique({
      where: { id: room.id },
      include: { questions: true },
    });
    expect(kept?.quizId).toBeNull();
    expect(kept?.questions.map((item) => item.id)).toEqual([question.id]);
    expect(kept?.questions[0]?.prompt).toBe("Vilken är huvudstaden?");
  });
});
