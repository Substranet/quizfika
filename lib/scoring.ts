import type { Difficulty } from "@/lib/types";

export const TIMER_MS = 20_000;
export const QUESTION_COUNT = 10;

export const BASE_POINTS: Record<Difficulty, number> = {
  easy: 100,
  medium: 150,
  hard: 200,
};

export const MAX_SPEED_BONUS: Record<Difficulty, number> = {
  easy: 50,
  medium: 75,
  hard: 100,
};

export type ScoreBreakdown = {
  points: number;
  speedBonus: number;
  elapsedMs: number;
};

export function scoreAnswer(input: {
  difficulty: Difficulty;
  isCorrect: boolean;
  elapsedMs: number;
  timed: boolean;
  /** Length of this question's clock. Defaults to the solo-quiz timer. */
  timerMs?: number;
}): ScoreBreakdown {
  const elapsedMs = Math.max(0, Math.round(input.elapsedMs));
  if (!input.isCorrect) {
    return { points: 0, speedBonus: 0, elapsedMs };
  }

  if (!input.timed) {
    return { points: BASE_POINTS[input.difficulty], speedBonus: 0, elapsedMs };
  }

  const timerMs = input.timerMs && input.timerMs > 0 ? input.timerMs : TIMER_MS;
  const capped = Math.min(elapsedMs, timerMs);
  const remainingRatio = (timerMs - capped) / timerMs;
  const speedBonus = Math.round(MAX_SPEED_BONUS[input.difficulty] * remainingRatio);
  return {
    points: BASE_POINTS[input.difficulty] + speedBonus,
    speedBonus,
    elapsedMs,
  };
}

export function gradeChoice(input: {
  correctAnswer: string;
  choice: string | null;
  difficulty: Difficulty;
  elapsedMs: number;
  timed: boolean;
  timerMs?: number;
}): ScoreBreakdown & { isCorrect: boolean } {
  const isCorrect = input.choice !== null && input.choice === input.correctAnswer;
  return {
    isCorrect,
    ...scoreAnswer({
      difficulty: input.difficulty,
      isCorrect,
      elapsedMs: input.elapsedMs,
      timed: input.timed,
      timerMs: input.timerMs,
    }),
  };
}

export function trailingStreak(flags: boolean[]): number {
  let streak = 0;
  for (let index = flags.length - 1; index >= 0; index -= 1) {
    if (!flags[index]) break;
    streak += 1;
  }
  return streak;
}

export function summarize(
  answers: Array<{ isCorrect: boolean; points: number; elapsedMs: number }>,
): { score: number; correctCount: number; totalTimeMs: number } {
  return answers.reduce(
    (total, answer) => ({
      score: total.score + answer.points,
      correctCount: total.correctCount + (answer.isCorrect ? 1 : 0),
      totalTimeMs: total.totalTimeMs + Math.max(0, answer.elapsedMs),
    }),
    { score: 0, correctCount: 0, totalTimeMs: 0 },
  );
}
