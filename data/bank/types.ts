import type { Category, Difficulty } from "@/lib/types";

export type RawQuestion = {
  id?: string;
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
  id?: string,
): RawQuestion {
  return { id, category, difficulty, question, correctAnswer, incorrectAnswers };
}
