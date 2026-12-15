import { entertainmentQuestions as enEntertainment } from "./entertainment";
import { generalQuestions as enGeneral } from "./general";
import { historyQuestions as enHistory } from "./history";
import { scienceQuestions as enScience } from "./science";
import { sportsQuestions as enSports } from "./sports";
import { entertainmentQuestions as svEntertainment } from "./sv/entertainment";
import { generalQuestions as svGeneral } from "./sv/general";
import { historyQuestions as svHistory } from "./sv/history";
import { scienceQuestions as svScience } from "./sv/science";
import { sportsQuestions as svSports } from "./sv/sports";
import type { RawQuestion } from "./types";

export const ENGLISH_BANK: RawQuestion[] = [
  ...enGeneral,
  ...enScience,
  ...enHistory,
  ...enSports,
  ...enEntertainment,
];

export const SWEDISH_BANK: RawQuestion[] = [
  ...svGeneral,
  ...svScience,
  ...svHistory,
  ...svSports,
  ...svEntertainment,
];

export const QUESTION_BANK: RawQuestion[] = SWEDISH_BANK;

export type { RawQuestion } from "./types";
