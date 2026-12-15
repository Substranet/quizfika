import { describe, expect, it } from "vitest";
import { ENGLISH_BANK, SWEDISH_BANK } from "@/data/bank";
import { assembleQuiz, buildQuiz, mapOpentdbPayload } from "@/lib/opentdb";
import { selectLocalQuestions } from "@/lib/questions";
import { CATEGORIES, DIFFICULTIES } from "@/lib/types";

describe("swedish question bank", () => {
  it("has at least 30 questions for every category and difficulty", () => {
    expect(SWEDISH_BANK.length).toBeGreaterThanOrEqual(450);
    for (const category of CATEGORIES) {
      for (const difficulty of DIFFICULTIES) {
        const count = SWEDISH_BANK.filter(
          (question) => question.category === category && question.difficulty === difficulty,
        ).length;
        expect(count).toBeGreaterThanOrEqual(30);
      }
    }
  });

  it("has unique ids, one correct answer, and four distinct options", () => {
    const ids = new Set<string>();
    const prompts = new Set<string>();
    for (const question of SWEDISH_BANK) {
      expect(question.id).toBeTruthy();
      expect(ids.has(question.id ?? "")).toBe(false);
      ids.add(question.id ?? "");
      expect(prompts.has(question.question)).toBe(false);
      prompts.add(question.question);
      const options = [question.correctAnswer, ...question.incorrectAnswers];
      expect(options).toHaveLength(4);
      expect(new Set(options).size).toBe(4);
      expect(question.incorrectAnswers.includes(question.correctAnswer)).toBe(false);
      expect(options.every((option) => option.trim().length > 0)).toBe(true);
      expect(question.question.trim().length).toBeGreaterThan(0);
    }
  });

  it("can deal a 10-question Swedish quiz for a combo", () => {
    const quiz = selectLocalQuestions("history", "hard", 10, new Set(), Math.random, "sv");
    expect(quiz).toHaveLength(10);
    expect(new Set(quiz.map((question) => question.question)).size).toBe(10);
  });
});

describe("english fallback bank", () => {
  it("still covers every category and difficulty for the future English site", () => {
    for (const category of CATEGORIES) {
      for (const difficulty of DIFFICULTIES) {
        const count = ENGLISH_BANK.filter(
          (question) => question.category === category && question.difficulty === difficulty,
        ).length;
        expect(count).toBeGreaterThanOrEqual(10);
      }
    }
  });
});

describe("OpenTDB mapping", () => {
  it("decodes HTML entities and drops broken rows", () => {
    const mapped = mapOpentdbPayload({
      response_code: 0,
      results: [
        {
          type: "multiple",
          question: "Tom &amp; Jerry&#039;s show",
          correct_answer: "Cat &amp; Mouse",
          incorrect_answers: ["Dog", "Bird", "Fish"],
        },
        {
          type: "boolean",
          question: "Ignored",
          correct_answer: "True",
          incorrect_answers: ["False"],
        },
      ],
    });
    expect(mapped).toEqual([
      {
        question: "Tom & Jerry's show",
        correctAnswer: "Cat & Mouse",
        incorrectAnswers: ["Dog", "Bird", "Fish"],
      },
    ]);
  });

  it("pads a short API response from the local bank", () => {
    const assembled = assembleQuiz("science", "easy", [
      {
        question: "A made-up science question that is not in the bank?",
        correctAnswer: "Yes",
        incorrectAnswers: ["No", "Maybe", "Never"],
      },
    ]);
    expect(assembled.source).toBe("mixed");
    expect(assembled.items).toHaveLength(10);
    expect(assembled.items[0]?.question).toContain("made-up");
  });

  it("uses only the local bank when the API returns nothing", () => {
    const assembled = assembleQuiz("sports", "medium", []);
    expect(assembled.source).toBe("local");
    expect(assembled.items).toHaveLength(10);
  });
});

describe("site locale question source", () => {
  it("does not call OpenTDB on the Swedish site", async () => {
    let called = false;
    const quiz = await buildQuiz(
      "history",
      "hard",
      async () => {
        called = true;
        return [];
      },
      () => 0.2,
      "sv",
    );
    expect(called).toBe(false);
    expect(quiz.source).toBe("local");
    expect(quiz.items).toHaveLength(10);
  });

  it("uses OpenTDB when the site locale is English", async () => {
    const quiz = await buildQuiz(
      "sports",
      "medium",
      async () =>
        Array.from({ length: 10 }, (_, index) => ({
          question: `Remote sports question ${index} that is not in the bank`,
          correctAnswer: "Yes",
          incorrectAnswers: ["No", "Maybe", "Never"] as [string, string, string],
        })),
      () => 0.2,
      "en",
    );
    expect(quiz.source).toBe("opentdb");
    expect(quiz.items).toHaveLength(10);
  });
});
