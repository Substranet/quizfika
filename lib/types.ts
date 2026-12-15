export const CATEGORIES = [
  "general",
  "science",
  "history",
  "sports",
  "entertainment",
] as const;

export const DIFFICULTIES = ["easy", "medium", "hard"] as const;

export type Category = (typeof CATEGORIES)[number];
export type Difficulty = (typeof DIFFICULTIES)[number];
export type QuizSource = "opentdb" | "local" | "mixed";

export type PublicUser = {
  id: string;
  name: string;
  email: string | null;
  isGuest: boolean;
  needsTerms: boolean;
};

export type PlayQuestion = {
  id: string;
  prompt: string;
  options: string[];
};

export type AnswerFeedback = {
  questionId: string;
  selectedAnswer: string | null;
  correctAnswer: string;
  isCorrect: boolean;
  points: number;
  speedBonus: number;
  streak: number;
};

export type AnswerResponse = PlayState & {
  feedback: AnswerFeedback;
};

export type PlayState = {
  attemptId: string;
  category: Category;
  difficulty: Difficulty;
  timed: boolean;
  status: "active" | "completed";
  questionIndex: number;
  total: number;
  answeredCount: number;
  timerMs: number;
  questionStartedAt: string;
  serverNow: string;
  earnedPoints: number[];
  question: PlayQuestion | null;
};

export type ReviewQuestion = {
  position: number;
  prompt: string;
  options: string[];
  correctAnswer: string;
  selectedAnswer: string | null;
  isCorrect: boolean;
  points: number;
  speedBonus: number;
  elapsedMs: number;
};

export type QuizResult = {
  attemptId: string;
  category: Category;
  difficulty: Difficulty;
  timed: boolean;
  score: number;
  correctCount: number;
  total: number;
  totalTimeMs: number;
  source: QuizSource;
  completedAt: string;
  questions: ReviewQuestion[];
};

export type LeaderboardRow = {
  rank: number;
  name: string;
  isGuest: boolean;
  isYou: boolean;
  category: Category;
  difficulty: Difficulty;
  score: number;
  correctCount: number;
  totalTimeMs: number;
  completedAt: string;
};

export type HistoryAttempt = {
  id: string;
  category: Category;
  difficulty: Difficulty;
  timed: boolean;
  status: "active" | "completed";
  score: number;
  correctCount: number;
  totalTimeMs: number;
  startedAt: string;
  completedAt: string | null;
};

export type HistoryBest = {
  category: Category;
  difficulty: Difficulty;
  score: number;
  attemptId: string;
  completedAt: string;
};

export function isCategory(value: string | undefined): value is Category {
  return CATEGORIES.includes(value as Category);
}

export function isDifficulty(value: string | undefined): value is Difficulty {
  return DIFFICULTIES.includes(value as Difficulty);
}

export function isQuizSource(value: string): value is QuizSource {
  return value === "opentdb" || value === "local" || value === "mixed";
}
