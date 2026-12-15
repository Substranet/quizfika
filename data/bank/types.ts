import type { Category, Difficulty } from "@/lib/types";

export type RawQuestion = {
  category: Category;
  difficulty: Difficulty;
  question: string;
  correctAnswer: string;
  incorrectAnswers: [string, string, string];
};

export function q(
  category: Category,
  difficulty: Difficulty,
  question: string,
  correctAnswer: string,
  incorrectAnswers: [string, string, string],
): RawQuestion {
  return { category, difficulty, question, correctAnswer, incorrectAnswers };
}
