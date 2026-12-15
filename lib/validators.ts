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
