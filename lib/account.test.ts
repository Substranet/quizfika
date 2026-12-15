import { execSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { rmSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { deleteAccount, exportAccountData, signupConsentWrite } from "@/lib/account";
import { legal } from "@/lib/legal";
import { deleteExpiredRooms } from "@/lib/live/retention";
import { safeNextPath } from "@/lib/safe-next";
import { signupSchema } from "@/lib/validators";

const file = "/tmp/quizfika-account-test.db";
const url = `file:${file}`;
let db: PrismaClient;

const baseSignup = {
  name: "Maja Fika",
  email: "maja@quizfika.test",
  password: "fikapaus",
  ageConfirmed: true,
  acceptTerms: true,
  acceptPrivacy: true,
};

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

describe("sign-up consents", () => {
  it("requires terms, privacy, and age, and does not ask for marketing", () => {
    const ok = signupSchema.safeParse(baseSignup);
    expect(ok.success).toBe(true);
    if (!ok.success) return;
    expect(ok.data).not.toHaveProperty("marketingConsent");
    expect(Object.keys(ok.data).sort()).toEqual(
      ["acceptPrivacy", "acceptTerms", "ageConfirmed", "email", "name", "password"].sort(),
    );

    const withoutTerms = signupSchema.safeParse({ ...baseSignup, acceptTerms: false });
    expect(withoutTerms.success).toBe(false);
    if (!withoutTerms.success) {
      expect(withoutTerms.error.issues.some((issue) => issue.message === "TERMS_REQUIRED")).toBe(true);
    }

    const withoutPrivacy = signupSchema.safeParse({ ...baseSignup, acceptPrivacy: false });
    expect(withoutPrivacy.success).toBe(false);
    if (!withoutPrivacy.success) {
      expect(withoutPrivacy.error.issues.some((issue) => issue.message === "PRIVACY_REQUIRED")).toBe(true);
    }

    const withoutAge = signupSchema.safeParse({ ...baseSignup, ageConfirmed: false });
    expect(withoutAge.success).toBe(false);
    if (!withoutAge.success) {
      expect(withoutAge.error.issues.some((issue) => issue.message === "AGE_REQUIRED")).toBe(true);
    }
  });

  it("stores terms and privacy timestamps and version", async () => {
    const now = new Date("2026-12-15T10:00:00.000Z");
    const consents = signupConsentWrite(now);
    expect(consents.termsVersion).toBe(legal.termsVersion);
    expect(consents.privacyVersion).toBe(legal.privacyVersion);
    expect(consents).not.toHaveProperty("marketingConsent");

    const suffix = randomBytes(4).toString("hex");
    const user = await db.user.create({
      data: {
        name: "Maja",
        email: `maja-${suffix}@quizfika.test`,
        passwordHash: "hash",
        isGuest: false,
        ...consents,
      },
    });
    const stored = await db.user.findUniqueOrThrow({ where: { id: user.id } });
    expect(stored.termsAcceptedAt?.toISOString()).toBe(now.toISOString());
    expect(stored.privacyAckAt?.toISOString()).toBe(now.toISOString());
    expect(stored.ageConfirmedAt?.toISOString()).toBe(now.toISOString());
    expect(stored.termsVersion).toBe(legal.termsVersion);
    expect(stored.privacyVersion).toBe(legal.privacyVersion);
  });
});

describe("account export and deletion", () => {
  it("exports account, consents, quizzes, and games without the password", async () => {
    const suffix = randomBytes(4).toString("hex");
    const host = await db.user.create({
      data: {
        name: "Värd",
        email: `host-${suffix}@quizfika.test`,
        passwordHash: "secret-hash",
        ...signupConsentWrite(),
      },
    });
    await db.quiz.create({
      data: {
        hostId: host.id,
        title: "Fikafrågor",
        questions: {
          create: {
            position: 0,
            prompt: "Vad dricker vi?",
            options: ["Te", "Kaffe", "Mjölk", "Vatten"],
            correctIndex: 1,
          },
        },
      },
    });
    const quiz = await db.quiz.findFirstOrThrow({ where: { hostId: host.id } });
    await db.room.create({
      data: {
        pin: suffix.slice(0, 6).padEnd(6, "1"),
        hostId: host.id,
        quizId: quiz.id,
        title: "Fikalaget",
        source: "quiz",
        status: "ended",
        players: {
          create: { nickname: "Kim", nicknameKey: `kim-${suffix}`, tokenHash: `token-${suffix}`, score: 100 },
        },
      },
    });

    const data = await exportAccountData(db, host.id);
    expect(data?.account.email).toBe(host.email);
    expect(data?.consents.termsVersion).toBe(legal.termsVersion);
    expect(data?.consents.privacyVersion).toBe(legal.privacyVersion);
    expect(data?.consents).not.toHaveProperty("marketingConsent");
    expect(data?.quizzes).toHaveLength(1);
    expect(data?.quizzes[0]?.title).toBe("Fikafrågor");
    expect(data?.games).toHaveLength(1);
    expect(data?.games[0]?.players[0]?.nickname).toBe("Kim");
    const serialized = JSON.stringify(data);
    expect(serialized).not.toContain("secret-hash");
    expect(serialized).not.toContain("passwordHash");
    expect(serialized).not.toContain(`token-${suffix}`);
  });

  it("deletes the account and cascades that user's quizzes and games", async () => {
    const suffix = randomBytes(4).toString("hex");
    const host = await db.user.create({
      data: { name: "Värd", email: `gone-${suffix}@quizfika.test`, passwordHash: "x" },
    });
    const other = await db.user.create({
      data: { name: "Kvar", email: `stay-${suffix}@quizfika.test`, passwordHash: "y" },
    });
    const quiz = await db.quiz.create({
      data: {
        hostId: host.id,
        title: "Bort",
        questions: {
          create: {
            position: 0,
            prompt: "Hej?",
            options: ["A", "B", "C", "D"],
            correctIndex: 0,
          },
        },
      },
    });
    const room = await db.room.create({
      data: {
        pin: suffix.slice(0, 6).padEnd(6, "2"),
        hostId: host.id,
        quizId: quiz.id,
        title: "Rum",
        source: "quiz",
        questions: {
          create: {
            position: 0,
            prompt: "Hej?",
            options: ["A", "B", "C", "D"],
            correctIndex: 0,
            difficulty: "easy",
            timeLimitSec: 20,
          },
        },
        players: {
          create: { nickname: "Bo", nicknameKey: `bo-${suffix}`, tokenHash: `hash-${suffix}` },
        },
      },
      include: { questions: true, players: true },
    });
    const question = room.questions[0];
    const player = room.players[0];
    if (!question || !player) throw new Error("seed failed");
    await db.answer.create({
      data: { playerId: player.id, questionId: question.id, choiceIndex: 0, isCorrect: true, points: 100 },
    });
    await db.quiz.create({
      data: { hostId: other.id, title: "Kvar", questions: { create: { position: 0, prompt: "Kvar?", options: ["A", "B", "C", "D"], correctIndex: 1 } } },
    });

    await deleteAccount(db, host.id);

    expect(await db.user.findUnique({ where: { id: host.id } })).toBeNull();
    expect(await db.quiz.count({ where: { hostId: host.id } })).toBe(0);
    expect(await db.room.count({ where: { hostId: host.id } })).toBe(0);
    expect(await db.user.findUnique({ where: { id: other.id } })).not.toBeNull();
    expect(await db.quiz.count({ where: { hostId: other.id } })).toBe(1);
  });
});

describe("ended room retention", () => {
  it("deletes ended rooms, players, and answers older than 12 months", async () => {
    const suffix = randomBytes(4).toString("hex");
    const host = await db.user.create({
      data: { name: "Värd", email: `old-${suffix}@quizfika.test` },
    });
    const oldEnded = new Date();
    oldEnded.setMonth(oldEnded.getMonth() - 13);
    const recentEnded = new Date();
    recentEnded.setMonth(recentEnded.getMonth() - 1);

    async function room(pin: string, status: string, endedAt: Date | null) {
      return db.room.create({
        data: {
          pin,
          hostId: host.id,
          title: pin,
          source: "bank",
          status,
          endedAt,
          questions: {
            create: {
              position: 0,
              prompt: "Hej?",
              options: ["A", "B", "C", "D"],
              correctIndex: 0,
              difficulty: "easy",
              timeLimitSec: 20,
            },
          },
          players: {
            create: { nickname: "Bo", nicknameKey: `${pin}-${suffix}`, tokenHash: `tok-${pin}` },
          },
        },
        include: { questions: true, players: true },
      });
    }

    const pin = (digit: string) => `${suffix.slice(0, 5)}${digit}`;
    const expired = await room(pin("3"), "ended", oldEnded);
    const fresh = await room(pin("4"), "ended", recentEnded);
    const lobby = await room(pin("5"), "lobby", null);
    const expiredQuestion = expired.questions[0];
    const expiredPlayer = expired.players[0];
    if (!expiredQuestion || !expiredPlayer) throw new Error("seed failed");
    await db.answer.create({
      data: {
        playerId: expiredPlayer.id,
        questionId: expiredQuestion.id,
        choiceIndex: 0,
        isCorrect: true,
        points: 100,
      },
    });

    const removed = await deleteExpiredRooms(db);
    expect(removed).toBeGreaterThanOrEqual(1);
    expect(await db.room.findUnique({ where: { id: expired.id } })).toBeNull();
    expect(await db.player.count({ where: { roomId: expired.id } })).toBe(0);
    expect(await db.answer.count({ where: { questionId: expiredQuestion.id } })).toBe(0);
    expect(await db.room.findUnique({ where: { id: fresh.id } })).not.toBeNull();
    expect(await db.room.findUnique({ where: { id: lobby.id } })).not.toBeNull();
    expect(await db.quiz.count({ where: { hostId: host.id } })).toBe(0);
  });
});

describe("safe next path", () => {
  it("keeps in-app paths and drops open redirects", () => {
    expect(safeNextPath("/live/quiz/ny")).toBe("/live/quiz/ny");
    expect(safeNextPath("https://evil.example")).toBe("/live/quiz/ny");
    expect(safeNextPath("//evil.example")).toBe("/live/quiz/ny");
    expect(safeNextPath(undefined, "/")).toBe("/");
  });
});
