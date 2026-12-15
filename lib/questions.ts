import { ENGLISH_BANK, SWEDISH_BANK, type RawQuestion } from "@/data/bank";
import { QUESTION_COUNT } from "@/lib/scoring";
import { shuffle } from "@/lib/shuffle";
import { siteLocale, type SiteLocale } from "@/lib/site";
import type { Category, Difficulty } from "@/lib/types";

export function bankFor(locale: SiteLocale): RawQuestion[] {
  return locale === "en" ? ENGLISH_BANK : SWEDISH_BANK;
}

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
  locale: SiteLocale = siteLocale(),
): NormalizedQuestion[] {
  const pool = bankFor(locale).filter(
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
