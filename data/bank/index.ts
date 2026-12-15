import { entertainmentQuestions } from "./entertainment";
import { generalQuestions } from "./general";
import { historyQuestions } from "./history";
import { scienceQuestions } from "./science";
import { sportsQuestions } from "./sports";
import type { RawQuestion } from "./types";

export const QUESTION_BANK: RawQuestion[] = [
  ...generalQuestions,
  ...scienceQuestions,
  ...historyQuestions,
  ...sportsQuestions,
  ...entertainmentQuestions,
];

export type { RawQuestion } from "./types";
