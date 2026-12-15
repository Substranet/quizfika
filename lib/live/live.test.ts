import { describe, expect, it } from "vitest";
import { resultsCsv } from "@/lib/live/csv";
import { projectHostView, projectPlayerView } from "@/lib/live/project";
import {
  ANSWER_GRACE_MS,
  dealOptions,
  firstFreePin,
  randomPin,
  rankPlayers,
  screenNickname,
  shouldAutoReveal,
  stepLive,
  type LiveState,
} from "@/lib/live/rules";
import type { ProjectInput } from "@/lib/live/types";
import { gradeChoice } from "@/lib/scoring";

const lobby: LiveState = {
  phase: "lobby",
  questionCount: 2,
  index: -1,
  startedAt: null,
  timeLimitMs: 20_000,
  answered: 0,
  players: 2,
  locked: false,
};

function questionState(overrides: Partial<LiveState> = {}): LiveState {
  return {
    phase: "question",
    questionCount: 2,
    index: 0,
    startedAt: 1_000,
    timeLimitMs: 20_000,
    answered: 0,
    players: 2,
    locked: false,
    ...overrides,
  };
}

describe("randomPin", () => {
  it("formats a 6-digit pin, including leading zeros", () => {
    expect(randomPin(() => 42)).toBe("000042");
    expect(randomPin(() => 0)).toBe("000000");
    expect(randomPin(() => 999_999)).toBe("999999");
    expect(isSix(randomPin(() => 123456))).toBe(true);
  });

  it("skips pins that are already taken and gives up when every try collides", () => {
    let draw = 0;
    const pin = firstFreePin((value) => value === "000001", () => (draw++ === 0 ? 1 : 8), 3);
    expect(pin).toBe("000008");
    expect(firstFreePin(() => true, () => 7, 4)).toBeNull();
  });
});

function isSix(value: string): boolean {
  return /^\d{6}$/.test(value);
}

describe("screenNickname", () => {
  it("trims a usable nickname and rejects length, symbols, and profanity", () => {
    const ok = screenNickname("  Ada  ");
    expect(ok).toEqual({ ok: true, nickname: "Ada", key: "ada" });
    expect(screenNickname("A").ok).toBe(false);
    expect(screenNickname("Bo!!").ok).toBe(false);
    expect(screenNickname("Fika").ok).toBe(true);
    expect(screenNickname("f1tta")).toMatchObject({ ok: false, error: "PROFANITY" });
    expect(screenNickname("jävla")).toMatchObject({ ok: false, error: "PROFANITY" });
  });
});

describe("stepLive", () => {
  it("starts only from the lobby when players and questions exist", () => {
    expect(stepLive({ ...lobby, players: 0 }, "start", 50)).toMatchObject({ ok: false, error: "NEED_PLAYERS" });
    expect(stepLive({ ...lobby, questionCount: 0 }, "start", 50)).toMatchObject({
      ok: false,
      error: "NEED_QUESTIONS",
    });
    const started = stepLive(lobby, "start", 50, { timeLimitMs: 10_000 });
    expect(started).toMatchObject({
      ok: true,
      revealQuestion: false,
      state: { phase: "question", index: 0, startedAt: 50, answered: 0, timeLimitMs: 10_000 },
    });
    expect(stepLive(questionState(), "start", 60)).toMatchObject({ ok: false, error: "BAD_PHASE" });
  });

  it("reveals when the host says so, when everyone has answered, or after the grace period", () => {
    const live = questionState();
    expect(shouldAutoReveal(live, live.startedAt! + live.timeLimitMs)).toBe(false);
    expect(shouldAutoReveal(live, live.startedAt! + live.timeLimitMs + ANSWER_GRACE_MS)).toBe(true);
    expect(stepLive(live, "tick", live.startedAt! + 1000)).toMatchObject({ ok: true, revealQuestion: false });
    expect(stepLive({ ...live, answered: 2 }, "tick", live.startedAt! + 1000)).toMatchObject({
      ok: true,
      revealQuestion: true,
      state: { phase: "reveal" },
    });
    expect(stepLive(live, "reveal", live.startedAt! + 1000)).toMatchObject({
      ok: true,
      revealQuestion: true,
      state: { phase: "reveal" },
    });
    expect(stepLive(lobby, "reveal", 10)).toMatchObject({ ok: false, error: "BAD_PHASE" });
  });

  it("advances to the next question and ends on the last one", () => {
    const reveal: LiveState = { ...questionState(), phase: "reveal", answered: 2 };
    const next = stepLive(reveal, "next", 9_000, { timeLimitMs: 15_000 });
    expect(next).toMatchObject({
      ok: true,
      state: { phase: "question", index: 1, startedAt: 9_000, answered: 0, timeLimitMs: 15_000 },
    });
    const last = stepLive({ ...reveal, index: 1 }, "next", 12_000);
    expect(last).toMatchObject({ ok: true, state: { phase: "ended" } });
  });

  it("locks the room and closes the current question when the host ends early", () => {
    expect(stepLive(lobby, "lock", 10)).toMatchObject({ ok: true, state: { locked: true, phase: "lobby" } });
    expect(stepLive({ ...lobby, locked: true }, "unlock", 10)).toMatchObject({ ok: true, state: { locked: false } });
    const ended = stepLive(questionState({ answered: 1 }), "end", 4_000);
    expect(ended).toMatchObject({ ok: true, revealQuestion: true, state: { phase: "ended" } });
    expect(stepLive({ ...lobby, phase: "ended" }, "end", 10)).toMatchObject({ ok: true, revealQuestion: false });
  });
});

describe("dealOptions and rankPlayers", () => {
  it("keeps the correct text after shuffling", () => {
    const dealt = dealOptions(["Oslo", "Stockholm", "Malmö", "Uppsala"], 1, () => 0);
    expect(dealt.options).toHaveLength(4);
    expect(dealt.options[dealt.correctIndex]).toBe("Stockholm");
  });

  it("ranks by score, then correct answers, then nickname", () => {
    expect(
      rankPlayers([
        { id: "b", nickname: "Bo", score: 100, correctCount: 1 },
        { id: "a", nickname: "Ada", score: 100, correctCount: 2 },
        { id: "c", nickname: "Cia", score: 40, correctCount: 0 },
      ]).map((row) => row.nickname),
    ).toEqual(["Ada", "Bo", "Cia"]);
  });
});

describe("live scoring", () => {
  it("matches solo scoring when the live clock is the standard 20 seconds", () => {
    const live = gradeChoice({
      correctAnswer: "1",
      choice: "1",
      difficulty: "medium",
      elapsedMs: 4_000,
      timed: true,
      timerMs: 20_000,
    });
    const solo = gradeChoice({
      correctAnswer: "1",
      choice: "1",
      difficulty: "medium",
      elapsedMs: 4_000,
      timed: true,
    });
    expect(live).toEqual(solo);
    expect(live.points).toBeGreaterThan(150);
  });
});

function room(overrides: Partial<ProjectInput> = {}): ProjectInput {
  return {
    id: "room-1",
    pin: "123456",
    title: "Fika",
    phase: "question",
    locked: false,
    source: "quiz",
    category: null,
    difficulty: "easy",
    index: 0,
    startedAt: new Date(0).toISOString(),
    endedAt: null,
    serverNow: new Date(1000).toISOString(),
    questions: [
      {
        position: 0,
        prompt: "Vilken är Sveriges huvudstad?",
        options: ["Oslo", "Stockholm", "Malmö", "Uppsala"],
        correctIndex: 1,
        timeLimitSec: 20,
      },
    ],
    players: [
      { id: "ada", nickname: "Ada", score: 0, correctCount: 0, removed: false },
      { id: "bo", nickname: "Bo", score: 0, correctCount: 0, removed: false },
      { id: "gone", nickname: "Gone", score: 10, correctCount: 0, removed: true },
    ],
    answers: [],
    ...overrides,
  };
}

describe("project views", () => {
  it("hides the correct answer from players and the host until the reveal", () => {
    const playing = room();
    const player = projectPlayerView(playing, "ada");
    const host = projectHostView(playing);
    expect(player.reveal).toBeNull();
    expect(player.question?.options).toEqual(["Oslo", "Stockholm", "Malmö", "Uppsala"]);
    expect(host.distribution).toBeNull();
    expect(JSON.stringify(player)).not.toContain("correctIndex");
    expect(JSON.stringify(host)).not.toContain("correctIndex");
    expect(player.names).toEqual(["Ada", "Bo"]);
  });

  it("shows the reveal, points, and answer counts after the question", () => {
    const revealed = room({
      phase: "reveal",
      answers: [
        {
          playerId: "ada",
          position: 0,
          choiceIndex: 1,
          isCorrect: true,
          points: 150,
          speedBonus: 50,
          elapsedMs: 0,
        },
      ],
      players: [
        { id: "ada", nickname: "Ada", score: 150, correctCount: 1, removed: false },
        { id: "bo", nickname: "Bo", score: 0, correctCount: 0, removed: false },
      ],
    });
    const player = projectPlayerView(revealed, "ada");
    expect(player.reveal).toMatchObject({ correctIndex: 1, yourIndex: 1, correct: true, points: 150 });
    expect(player.scoreboard?.[0]?.nickname).toBe("Ada");
    const host = projectHostView(revealed);
    expect(host.distribution).toEqual({ counts: [0, 1, 0, 0], blanks: 0, correctIndex: 1 });
  });
});

describe("resultsCsv", () => {
  it("quotes commas and neutralises formula-like nicknames", () => {
    const csv = resultsCsv({
      players: [{ nickname: "=Ada, Bo", score: 10, correctCount: 1, removed: false }],
      questions: [
        { position: 0, prompt: 'Say "hej"', options: ["Ja", "Nej", "Kanske", "Aldrig"], correctIndex: 0 },
      ],
      answers: [
        {
          nickname: "=Ada, Bo",
          position: 0,
          choiceIndex: 0,
          isCorrect: true,
          points: 10,
          speedBonus: 0,
          elapsedMs: 1000,
        },
      ],
    });
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain(`"'=Ada, Bo"`);
    expect(csv).toContain(`"Say ""hej"""`);
    expect(csv).toContain("Ja");
  });
});
