import { describe, expect, it } from "vitest";
import { QUESTION_BANK } from "@/data/bank";
import { assembleQuiz, mapOpentdbPayload } from "@/lib/opentdb";
import { selectLocalQuestions } from "@/lib/questions";
import { CATEGORIES, DIFFICULTIES } from "@/lib/types";

describe("local question bank", () => {
  it("covers every category and difficulty with at least 10 questions", () => {
    expect(QUESTION_BANK.length).toBeGreaterThanOrEqual(150);
    for (const category of CATEGORIES) {
      for (const difficulty of DIFFICULTIES) {
        const count = QUESTION_BANK.filter(
          (question) => question.category === category && question.difficulty === difficulty,
        ).length;
        expect(count).toBeGreaterThanOrEqual(10);
      }
    }
  });

  it("has unique prompts and four distinct options", () => {
    const prompts = new Set<string>();
    for (const question of QUESTION_BANK) {
      expect(prompts.has(question.question)).toBe(false);
      prompts.add(question.question);
      const options = [question.correctAnswer, ...question.incorrectAnswers];
      expect(new Set(options).size).toBe(4);
      expect(options.every((option) => option.trim().length > 0)).toBe(true);
    }
  });

  it("can deal a 10-question local quiz for a combo", () => {
    const quiz = selectLocalQuestions("history", "hard", 10);
    expect(quiz).toHaveLength(10);
    expect(new Set(quiz.map((question) => question.question)).size).toBe(10);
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
