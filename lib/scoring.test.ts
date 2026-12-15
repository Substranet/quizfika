import { describe, expect, it } from "vitest";
import { gradeChoice, scoreAnswer, summarize, TIMER_MS, trailingStreak } from "@/lib/scoring";

describe("scoreAnswer", () => {
  it("awards full speed bonus for an instant correct easy answer", () => {
    expect(
      scoreAnswer({ difficulty: "easy", isCorrect: true, elapsedMs: 0, timed: true }),
    ).toEqual({ points: 150, speedBonus: 50, elapsedMs: 0 });
  });

  it("splits the speed bonus in half at the midpoint", () => {
    expect(
      scoreAnswer({
        difficulty: "medium",
        isCorrect: true,
        elapsedMs: TIMER_MS / 2,
        timed: true,
      }),
    ).toEqual({ points: 188, speedBonus: 38, elapsedMs: 10_000 });
  });

  it("drops the speed bonus when the timer is used up", () => {
    expect(
      scoreAnswer({ difficulty: "hard", isCorrect: true, elapsedMs: TIMER_MS, timed: true }),
    ).toEqual({ points: 200, speedBonus: 0, elapsedMs: TIMER_MS });
  });

  it("does not award a speed bonus after the timer, but keeps the base points", () => {
    expect(
      scoreAnswer({
        difficulty: "hard",
        isCorrect: true,
        elapsedMs: TIMER_MS + 4_000,
        timed: true,
      }),
    ).toEqual({ points: 200, speedBonus: 0, elapsedMs: TIMER_MS + 4_000 });
  });

  it("gives no points for a wrong answer", () => {
    expect(
      scoreAnswer({ difficulty: "easy", isCorrect: false, elapsedMs: 100, timed: true }),
    ).toEqual({ points: 0, speedBonus: 0, elapsedMs: 100 });
  });

  it("scales the speed bonus to a custom question timer", () => {
    expect(
      scoreAnswer({
        difficulty: "easy",
        isCorrect: true,
        elapsedMs: 5_000,
        timed: true,
        timerMs: 10_000,
      }),
    ).toEqual({ points: 125, speedBonus: 25, elapsedMs: 5_000 });
  });

  it("ignores speed when the quiz is untimed", () => {
    expect(
      scoreAnswer({ difficulty: "medium", isCorrect: true, elapsedMs: 200, timed: false }),
    ).toEqual({ points: 150, speedBonus: 0, elapsedMs: 200 });
  });

  it("clamps a negative elapsed time to zero", () => {
    expect(
      scoreAnswer({ difficulty: "easy", isCorrect: true, elapsedMs: -50, timed: true }).elapsedMs,
    ).toBe(0);
  });
});

describe("gradeChoice", () => {
  it("matches the stored answer exactly and ignores a client-supplied score", () => {
    const graded = gradeChoice({
      correctAnswer: "Stockholm",
      choice: "Stockholm",
      difficulty: "easy",
      elapsedMs: 0,
      timed: true,
    });
    expect(graded.isCorrect).toBe(true);
    expect(graded.points).toBe(150);
  });

  it("rejects a near miss and a skipped answer", () => {
    expect(
      gradeChoice({
        correctAnswer: "Stockholm",
        choice: "stockholm",
        difficulty: "easy",
        elapsedMs: 1000,
        timed: true,
      }).isCorrect,
    ).toBe(false);
    expect(
      gradeChoice({
        correctAnswer: "Stockholm",
        choice: null,
        difficulty: "easy",
        elapsedMs: TIMER_MS,
        timed: true,
      }).points,
    ).toBe(0);
  });
});

describe("trailingStreak", () => {
  it("counts a run of correct answers from the end", () => {
    expect(trailingStreak([true, false, true, true])).toBe(2);
    expect(trailingStreak([true, true, true])).toBe(3);
    expect(trailingStreak([true, false])).toBe(0);
    expect(trailingStreak([])).toBe(0);
  });
});

describe("summarize", () => {
  it("adds points, correct answers, and time", () => {
    expect(
      summarize([
        { isCorrect: true, points: 150, elapsedMs: 1000 },
        { isCorrect: false, points: 0, elapsedMs: 2000 },
        { isCorrect: true, points: 120, elapsedMs: 5000 },
      ]),
    ).toEqual({ score: 270, correctCount: 2, totalTimeMs: 8000 });
  });
});
