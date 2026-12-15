import { QUESTION_BANK, type RawQuestion } from "@/data/bank";
import type { Category, Difficulty } from "@/lib/types";
import { QUESTION_COUNT } from "@/lib/scoring";
import { shuffle } from "@/lib/shuffle";

export type NormalizedQuestion = {
  question: string;
  correctAnswer: string;
  incorrectAnswers: [string, string, string];
};

export function isUsableQuestion(question: {
  question: string;
  correctAnswer: string;
  incorrectAnswers: string[];
}): question is NormalizedQuestion {
  const options = [question.correctAnswer, ...question.incorrectAnswers].map((part) =>
    part.trim(),
  );
  return (
    question.question.trim().length > 0 &&
    options.length === 4 &&
    options.every((option) => option.length > 0) &&
    new Set(options).size === 4
  );
}

export function selectLocalQuestions(
  category: Category,
  difficulty: Difficulty,
  count = QUESTION_COUNT,
  exclude: ReadonlySet<string> = new Set(),
  rng: () => number = Math.random,
): NormalizedQuestion[] {
  const pool = QUESTION_BANK.filter(
    (question) =>
      question.category === category &&
      question.difficulty === difficulty &&
      !exclude.has(question.question.trim().toLowerCase()),
  );
  return shuffle(pool, rng)
    .slice(0, count)
    .map((question: RawQuestion) => ({
      question: question.question,
      correctAnswer: question.correctAnswer,
      incorrectAnswers: question.incorrectAnswers,
    }));
}
