export const LETTERS = ["A", "B", "C", "D"] as const;

export type LivePhase = "lobby" | "question" | "reveal" | "ended";

export type ScoreRow = {
  rank: number;
  playerId: string;
  nickname: string;
  score: number;
  correctCount: number;
  you: boolean;
};

export type LiveQuestion = {
  index: number;
  total: number;
  prompt: string;
  options: string[];
  timeLimitMs: number;
  startedAt: string;
};

export type PlayerView = {
  role: "player";
  pin: string;
  title: string;
  phase: LivePhase;
  locked: boolean;
  difficulty: string;
  serverNow: string;
  you: {
    id: string;
    nickname: string;
    score: number;
    correctCount: number;
    answered: boolean;
    choiceIndex: number | null;
  };
  names: string[];
  question: LiveQuestion | null;
  reveal: null | {
    correctIndex: number;
    yourIndex: number | null;
    correct: boolean;
    points: number;
    speedBonus: number;
  };
  earned: number[];
  scoreboard: ScoreRow[] | null;
  podium: boolean;
};

export type HostView = {
  role: "host";
  id: string;
  pin: string;
  title: string;
  phase: LivePhase;
  locked: boolean;
  source: "quiz" | "bank";
  category: string | null;
  difficulty: string;
  serverNow: string;
  index: number;
  questionCount: number;
  players: {
    id: string;
    nickname: string;
    score: number;
    correctCount: number;
    answered: boolean;
  }[];
  question: LiveQuestion | null;
  distribution: null | {
    counts: number[];
    blanks: number;
    correctIndex: number;
  };
  earned: number[];
  scoreboard: ScoreRow[];
  endedAt: string | null;
};

export type ProjectAnswer = {
  playerId: string;
  position: number;
  choiceIndex: number | null;
  isCorrect: boolean;
  points: number;
  speedBonus: number;
  elapsedMs: number;
};

export type ProjectInput = {
  id: string;
  pin: string;
  title: string;
  phase: LivePhase;
  locked: boolean;
  source: "quiz" | "bank";
  category: string | null;
  difficulty: string;
  index: number;
  startedAt: string | null;
  endedAt: string | null;
  serverNow: string;
  questions: {
    position: number;
    prompt: string;
    options: string[];
    correctIndex: number;
    timeLimitSec: number;
  }[];
  players: {
    id: string;
    nickname: string;
    score: number;
    correctCount: number;
    removed: boolean;
  }[];
  answers: ProjectAnswer[];
};

export type QuizSummary = {
  id: string;
  title: string;
  difficulty: string;
  questionCount: number;
  updatedAt: string;
};

export type QuizDetail = {
  id: string;
  title: string;
  difficulty: string;
  questions: {
    id: string;
    prompt: string;
    options: string[];
    correctIndex: number;
    timeLimitSec: number | null;
  }[];
};

export type GameSummary = {
  id: string;
  pin: string;
  title: string;
  status: LivePhase;
  playerCount: number;
  questionCount: number;
  createdAt: string;
  endedAt: string | null;
};

export type GameDetail = {
  id: string;
  pin: string;
  title: string;
  status: LivePhase;
  source: "quiz" | "bank";
  category: string | null;
  difficulty: string;
  createdAt: string;
  endedAt: string | null;
  players: {
    id: string;
    nickname: string;
    score: number;
    correctCount: number;
    removed: boolean;
  }[];
  questions: {
    position: number;
    prompt: string;
    options: string[];
    correctIndex: number;
    answers: {
      playerId: string;
      nickname: string;
      choiceIndex: number | null;
      isCorrect: boolean;
      points: number;
      speedBonus: number;
      elapsedMs: number;
    }[];
  }[];
};
