import { z } from "zod";
import { CATEGORIES, DIFFICULTIES } from "@/lib/types";

export const nicknameSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/\s+/g, " "))
  .refine((value) => /^[\p{L}\p{N}][\p{L}\p{N} .'_-]{0,22}[\p{L}\p{N}]$/u.test(value), {
    message: "INVALID_NICKNAME",
  });

export const signupSchema = z.object({
  email: z.string().trim().email().max(120).transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(72),
  name: z
    .string()
    .trim()
    .transform((value) => value.replace(/\s+/g, " "))
    .refine((value) => /^[\p{L}\p{N}][\p{L}\p{N} .'_-]{0,38}[\p{L}\p{N}]$/u.test(value)),
});

export const signinSchema = z.object({
  email: z.string().trim().email().max(120).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(72),
});

export const startQuizSchema = z.object({
  category: z.enum(CATEGORIES),
  difficulty: z.enum(DIFFICULTIES),
  timed: z.boolean().optional().default(true),
});

export const answerSchema = z.object({
  questionId: z.string().min(1).max(80),
  choice: z.string().max(500).nullable(),
});

export const leaderboardQuerySchema = z.object({
  category: z.enum(CATEGORIES).optional(),
  difficulty: z.enum(DIFFICULTIES).optional(),
});

const liveQuestionSchema = z
  .object({
    prompt: z.string().trim().min(4).max(280),
    options: z.tuple([
      z.string().trim().min(1).max(120),
      z.string().trim().min(1).max(120),
      z.string().trim().min(1).max(120),
      z.string().trim().min(1).max(120),
    ]),
    correctIndex: z.number().int().min(0).max(3),
    timeLimitSec: z.number().int().min(5).max(90).nullable().optional(),
  })
  .refine((question) => new Set(question.options).size === 4);

const roomSeconds = z.number().int().min(5).max(90).optional();

export const quizDraftSchema = z.object({
  title: z.string().trim().min(2).max(80),
  difficulty: z.enum(DIFFICULTIES),
  questions: z.array(liveQuestionSchema).min(1).max(30),
});

export const createRoomSchema = z.discriminatedUnion("source", [
  z.object({
    source: z.literal("quiz"),
    quizId: z.string().min(1).max(80),
    defaultTimeSec: roomSeconds,
  }),
  z.object({
    source: z.literal("bank"),
    category: z.enum(CATEGORIES),
    difficulty: z.enum(DIFFICULTIES),
    count: z.number().int().min(1).max(30),
    defaultTimeSec: roomSeconds,
  }),
]);

export const roomActionSchema = z.object({
  action: z.enum(["start", "reveal", "next", "end", "lock", "unlock", "kick"]),
  playerId: z.string().min(1).max(80).optional(),
});

export const joinRoomSchema = z.object({
  pin: z.string().regex(/^\d{6}$/),
  nickname: z.string().min(1).max(40),
});

export const liveAnswerSchema = z.object({
  choiceIndex: z.number().int().min(0).max(3),
});
