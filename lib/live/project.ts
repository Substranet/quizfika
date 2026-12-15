import { rankPlayers } from "@/lib/live/rules";
import type { HostView, PlayerView, ProjectInput, ScoreRow } from "@/lib/live/types";

function activePlayers(input: ProjectInput) {
  return input.players.filter((player) => !player.removed);
}

function currentQuestion(input: ProjectInput) {
  return input.questions.find((question) => question.position === input.index) ?? null;
}

function earnedFor(input: ProjectInput, playerId: string): number[] {
  return input.answers
    .filter((answer) => answer.playerId === playerId)
    .filter((answer) => {
      if (input.phase === "lobby") return false;
      if (input.phase === "question") return answer.position < input.index;
      if (input.phase === "reveal") return answer.position <= input.index;
      return true;
    })
    .sort((a, b) => a.position - b.position)
    .map((answer) => answer.points);
}

function questionView(input: ProjectInput) {
  const question = currentQuestion(input);
  if (!question || !input.startedAt) return null;
  if (input.phase !== "question" && input.phase !== "reveal") return null;
  return {
    index: question.position,
    total: input.questions.length,
    prompt: question.prompt,
    options: question.options,
    timeLimitMs: question.timeLimitSec * 1000,
    startedAt: input.startedAt,
  };
}

export function projectPlayerView(input: ProjectInput, playerId: string): PlayerView {
  const you = input.players.find((player) => player.id === playerId);
  const active = activePlayers(input);
  const question = currentQuestion(input);
  const mine =
    question == null
      ? null
      : (input.answers.find((answer) => answer.playerId === playerId && answer.position === question.position) ??
        null);
  const showBoard = input.phase === "reveal" || input.phase === "ended";
  const scoreboard: ScoreRow[] | null = showBoard ? rankPlayers(active, playerId) : null;
  return {
    role: "player",
    pin: input.pin,
    title: input.title,
    phase: input.phase,
    locked: input.locked,
    difficulty: input.difficulty,
    serverNow: input.serverNow,
    you: {
      id: playerId,
      nickname: you?.nickname ?? "",
      score: you?.score ?? 0,
      correctCount: you?.correctCount ?? 0,
      answered: mine != null,
      choiceIndex: mine?.choiceIndex ?? null,
    },
    names: active.map((player) => player.nickname),
    question: questionView(input),
    reveal:
      input.phase === "reveal" && question
        ? {
            correctIndex: question.correctIndex,
            yourIndex: mine?.choiceIndex ?? null,
            correct: mine?.isCorrect ?? false,
            points: mine?.points ?? 0,
            speedBonus: mine?.speedBonus ?? 0,
          }
        : null,
    earned: earnedFor(input, playerId),
    scoreboard,
    podium: input.phase === "ended",
  };
}

export function projectHostView(input: ProjectInput): HostView {
  const active = activePlayers(input);
  const question = currentQuestion(input);
  const activeIds = new Set(active.map((player) => player.id));
  const currentAnswers =
    question == null
      ? []
      : input.answers.filter((answer) => answer.position === question.position && activeIds.has(answer.playerId));
  const answeredIds = new Set(currentAnswers.map((answer) => answer.playerId));
  let distribution: HostView["distribution"] = null;
  if (input.phase === "reveal" && question) {
    const counts = [0, 0, 0, 0];
    let blanks = 0;
    for (const answer of currentAnswers) {
      if (answer.choiceIndex == null || answer.choiceIndex < 0 || answer.choiceIndex > 3) blanks += 1;
      else counts[answer.choiceIndex] = (counts[answer.choiceIndex] ?? 0) + 1;
    }
    distribution = { counts, blanks, correctIndex: question.correctIndex };
  }
  return {
    role: "host",
    id: input.id,
    pin: input.pin,
    title: input.title,
    phase: input.phase,
    locked: input.locked,
    source: input.source,
    category: input.category,
    difficulty: input.difficulty,
    serverNow: input.serverNow,
    index: input.index,
    questionCount: input.questions.length,
    players: active.map((player) => ({
      id: player.id,
      nickname: player.nickname,
      score: player.score,
      correctCount: player.correctCount,
      answered: answeredIds.has(player.id),
    })),
    question: questionView(input),
    distribution,
    earned: [],
    scoreboard: rankPlayers(active),
    endedAt: input.endedAt,
  };
}
