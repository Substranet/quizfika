import { shuffle } from "@/lib/shuffle";

export const ANSWER_GRACE_MS = 1_500;
export const MAX_PLAYERS = 50;

export type LivePhase = "lobby" | "question" | "reveal" | "ended";

export type LiveState = {
  phase: LivePhase;
  questionCount: number;
  index: number;
  startedAt: number | null;
  timeLimitMs: number;
  answered: number;
  players: number;
  locked: boolean;
};

export type LiveAction = "start" | "reveal" | "next" | "end" | "lock" | "unlock" | "tick" | "kick";

export type StepResult =
  | { ok: true; state: LiveState; revealQuestion: boolean }
  | { ok: false; error: "BAD_PHASE" | "NEED_PLAYERS" | "NEED_QUESTIONS" };

const BANNED = [
  "fuck",
  "shit",
  "bitch",
  "asshole",
  "cunt",
  "nigger",
  "nigga",
  "faggot",
  "slut",
  "whore",
  "hora",
  "fitta",
  "kuk",
  "javla",
  "neger",
  "pedofil",
  "pedo",
  "retard",
];

export function randomPin(nextInt: (max: number) => number): string {
  return nextInt(1_000_000).toString().padStart(6, "0");
}

export function isPin(value: string): boolean {
  return /^\d{6}$/.test(value);
}

export function firstFreePin(
  taken: (pin: string) => boolean,
  nextInt: (max: number) => number,
  tries = 12,
): string | null {
  for (let attempt = 0; attempt < tries; attempt += 1) {
    const pin = randomPin(nextInt);
    if (!taken(pin)) return pin;
  }
  return null;
}

export function shouldAutoReveal(state: LiveState, now: number): boolean {
  if (state.phase !== "question" || state.startedAt == null) return false;
  if (state.players > 0 && state.answered >= state.players) return true;
  return now >= state.startedAt + state.timeLimitMs + ANSWER_GRACE_MS;
}

export function stepLive(
  state: LiveState,
  action: LiveAction,
  now: number,
  options?: { timeLimitMs?: number },
): StepResult {
  if (action === "lock" || action === "unlock") {
    if (state.phase === "ended") return { ok: false, error: "BAD_PHASE" };
    return {
      ok: true,
      revealQuestion: false,
      state: { ...state, locked: action === "lock" },
    };
  }

  if (action === "end") {
    if (state.phase === "ended") return { ok: true, state, revealQuestion: false };
    return {
      ok: true,
      revealQuestion: state.phase === "question",
      state: { ...state, phase: "ended", startedAt: null },
    };
  }

  if (action === "tick") {
    if (!shouldAutoReveal(state, now)) return { ok: true, state, revealQuestion: false };
    return { ok: true, revealQuestion: true, state: { ...state, phase: "reveal" } };
  }

  if (action === "start") {
    if (state.phase !== "lobby") return { ok: false, error: "BAD_PHASE" };
    if (state.questionCount < 1) return { ok: false, error: "NEED_QUESTIONS" };
    if (state.players < 1) return { ok: false, error: "NEED_PLAYERS" };
    return {
      ok: true,
      revealQuestion: false,
      state: {
        ...state,
        phase: "question",
        index: 0,
        startedAt: now,
        answered: 0,
        timeLimitMs: positive(options?.timeLimitMs, state.timeLimitMs),
      },
    };
  }

  if (action === "reveal") {
    if (state.phase !== "question") return { ok: false, error: "BAD_PHASE" };
    return { ok: true, revealQuestion: true, state: { ...state, phase: "reveal" } };
  }

  if (action === "kick") return { ok: false, error: "BAD_PHASE" };

  if (action === "next") {
    if (state.phase !== "reveal") return { ok: false, error: "BAD_PHASE" };
    const index = state.index + 1;
    if (index >= state.questionCount) {
      return {
        ok: true,
        revealQuestion: false,
        state: { ...state, phase: "ended", startedAt: null },
      };
    }
    return {
      ok: true,
      revealQuestion: false,
      state: {
        ...state,
        phase: "question",
        index,
        startedAt: now,
        answered: 0,
        timeLimitMs: positive(options?.timeLimitMs, state.timeLimitMs),
      },
    };
  }

  return { ok: false, error: "BAD_PHASE" };
}

function positive(value: number | undefined, fallback: number): number {
  return value && value > 0 ? value : fallback;
}

function fold(value: string): string {
  return value
    .toLowerCase()
    .replace(/0/g, "o")
    .replace(/[1!]/g, "i")
    .replace(/3/g, "e")
    .replace(/[4@]/g, "a")
    .replace(/[$5]/g, "s")
    .replace(/7/g, "t")
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

export function screenNickname(
  raw: string,
): { ok: true; nickname: string; key: string } | { ok: false; error: "INVALID_NICKNAME" | "PROFANITY" } {
  const nickname = raw.trim().replace(/\s+/g, " ");
  if (
    nickname.length < 2 ||
    nickname.length > 16 ||
    !/^[\p{L}\p{N}][\p{L}\p{N} .'_-]{0,14}[\p{L}\p{N}]$/u.test(nickname)
  ) {
    return { ok: false, error: "INVALID_NICKNAME" };
  }
  const tokens = fold(nickname)
    .split(/[^a-z]+/)
    .filter((token) => token.length > 0);
  const flat = tokens.join("");
  for (const word of BANNED) {
    const folded = fold(word).replace(/[^a-z]/g, "");
    if (tokens.includes(folded)) return { ok: false, error: "PROFANITY" };
    if (folded.length >= 5 && flat.includes(folded)) return { ok: false, error: "PROFANITY" };
  }
  return { ok: true, nickname, key: nickname.toLocaleLowerCase("sv") };
}

export function dealOptions(
  options: string[],
  correctIndex: number,
  rng: () => number = Math.random,
): { options: string[]; correctIndex: number } {
  const correct = options[correctIndex] ?? "";
  const next = shuffle(options, rng);
  const found = next.indexOf(correct);
  return { options: next, correctIndex: found < 0 ? 0 : found };
}

export function rankPlayers(
  players: { id: string; nickname: string; score: number; correctCount: number }[],
  youId?: string,
): { rank: number; playerId: string; nickname: string; score: number; correctCount: number; you: boolean }[] {
  const sorted = [...players].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
    return a.nickname.localeCompare(b.nickname, "sv");
  });
  return sorted.map((player, index) => ({
    rank: index + 1,
    playerId: player.id,
    nickname: player.nickname,
    score: player.score,
    correctCount: player.correctCount,
    you: player.id === youId,
  }));
}
