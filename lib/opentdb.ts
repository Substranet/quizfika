import { decode } from "html-entities";
import { isUsableQuestion, selectLocalQuestions, type NormalizedQuestion } from "@/lib/questions";
import { QUESTION_COUNT } from "@/lib/scoring";
import { shuffle } from "@/lib/shuffle";
import { siteLocale, type SiteLocale } from "@/lib/site";
import type { Category, Difficulty, QuizSource } from "@/lib/types";

const OPENTDB_CATEGORY: Record<Category, number | number[]> = {
  general: 9,
  science: 17,
  history: 23,
  sports: 21,
  entertainment: [10, 11, 12, 14, 15],
};

type OpentdbResult = {
  question?: string;
  correct_answer?: string;
  incorrect_answers?: string[];
  type?: string;
};

type OpentdbPayload = {
  response_code?: number;
  results?: OpentdbResult[];
};

export type AssembledQuiz = {
  source: QuizSource;
  items: NormalizedQuestion[];
};

function clean(value: string): string {
  return decode(value).replace(/\s+/g, " ").trim();
}

export function mapOpentdbPayload(payload: OpentdbPayload): NormalizedQuestion[] {
  if (payload.response_code !== 0 || !Array.isArray(payload.results)) return [];
  const mapped: NormalizedQuestion[] = [];
  for (const result of payload.results) {
    if (result.type && result.type !== "multiple") continue;
    if (!result.question || !result.correct_answer || !result.incorrect_answers) continue;
    const candidate = {
      question: clean(result.question),
      correctAnswer: clean(result.correct_answer),
      incorrectAnswers: result.incorrect_answers.map((answer) => clean(answer)),
    };
    if (isUsableQuestion(candidate)) mapped.push(candidate);
  }
  return mapped;
}

export function assembleQuiz(
  category: Category,
  difficulty: Difficulty,
  apiQuestions: NormalizedQuestion[],
  rng: () => number = Math.random,
): AssembledQuiz {
  const seen = new Set<string>();
  const uniqueApi: NormalizedQuestion[] = [];
  for (const question of apiQuestions) {
    const key = question.question.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    uniqueApi.push(question);
  }

  if (uniqueApi.length >= QUESTION_COUNT) {
    return { source: "opentdb", items: shuffle(uniqueApi, rng).slice(0, QUESTION_COUNT) };
  }

  const local = selectLocalQuestions(category, difficulty, QUESTION_COUNT, seen, rng, "en");
  const items = [...uniqueApi, ...local].slice(0, QUESTION_COUNT);
  if (items.length < QUESTION_COUNT) {
    return {
      source: "local",
      items: selectLocalQuestions(category, difficulty, QUESTION_COUNT, new Set(), rng, "en"),
    };
  }
  return { source: uniqueApi.length === 0 ? "local" : "mixed", items };
}

function categoryId(category: Category, rng: () => number): number {
  const value = OPENTDB_CATEGORY[category];
  if (typeof value === "number") return value;
  const index = Math.floor(rng() * value.length);
  return value[index] ?? value[0];
}

export async function fetchOpentdbQuestions(
  category: Category,
  difficulty: Difficulty,
  fetchImpl: typeof fetch = fetch,
  rng: () => number = Math.random,
): Promise<NormalizedQuestion[]> {
  const url = new URL("https://opentdb.com/api.php");
  url.searchParams.set("amount", String(QUESTION_COUNT));
  url.searchParams.set("category", String(categoryId(category, rng)));
  url.searchParams.set("difficulty", difficulty);
  url.searchParams.set("type", "multiple");

  const response = await fetchImpl(url, {
    headers: {
      accept: "application/json",
      "user-agent": "Quizfika/1.0 (educational demo)",
    },
    signal: AbortSignal.timeout(5000),
    cache: "no-store",
  });
  if (!response.ok) return [];
  const payload = (await response.json()) as OpentdbPayload;
  return mapOpentdbPayload(payload);
}

export async function buildQuiz(
  category: Category,
  difficulty: Difficulty,
  loadRemote: () => Promise<NormalizedQuestion[]> = () =>
    fetchOpentdbQuestions(category, difficulty),
  rng: () => number = Math.random,
  locale: SiteLocale = siteLocale(),
): Promise<AssembledQuiz> {
  if (locale !== "en") {
    return {
      source: "local",
      items: selectLocalQuestions(category, difficulty, QUESTION_COUNT, new Set(), rng, "sv"),
    };
  }
  try {
    const remote = await loadRemote();
    return assembleQuiz(category, difficulty, remote, rng);
  } catch {
    return assembleQuiz(category, difficulty, [], rng);
  }
}
