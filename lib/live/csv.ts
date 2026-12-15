export type CsvPlayer = {
  nickname: string;
  score: number;
  correctCount: number;
  removed: boolean;
};

export type CsvQuestion = {
  position: number;
  prompt: string;
  options: string[];
  correctIndex: number;
};

export type CsvAnswer = {
  nickname: string;
  position: number;
  choiceIndex: number | null;
  isCorrect: boolean;
  points: number;
  speedBonus: number;
  elapsedMs: number;
};

function cell(value: string | number | boolean | null): string {
  if (value == null) return "";
  let text = String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  if (/[",\n\r]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

export function resultsCsv(input: {
  players: CsvPlayer[];
  questions: CsvQuestion[];
  answers: CsvAnswer[];
}): string {
  const header = [
    "nickname",
    "score",
    "correct_count",
    "removed",
    "question_number",
    "prompt",
    "choice",
    "correct_answer",
    "is_correct",
    "points",
    "speed_bonus",
    "elapsed_ms",
  ];
  const lines = [header.join(",")];
  const questions = new Map(input.questions.map((question) => [question.position, question]));
  for (const player of input.players) {
    const mine = input.answers.filter((answer) => answer.nickname === player.nickname);
    const rows = mine.length > 0 ? mine : [null];
    for (const answer of rows) {
      const question = answer ? questions.get(answer.position) : undefined;
      const choice =
        answer && question && answer.choiceIndex != null ? (question.options[answer.choiceIndex] ?? "") : "";
      const correct = question ? (question.options[question.correctIndex] ?? "") : "";
      lines.push(
        [
          cell(player.nickname),
          cell(player.score),
          cell(player.correctCount),
          cell(player.removed),
          cell(answer ? answer.position + 1 : null),
          cell(question?.prompt ?? null),
          cell(choice),
          cell(correct),
          cell(answer ? answer.isCorrect : null),
          cell(answer ? answer.points : null),
          cell(answer ? answer.speedBonus : null),
          cell(answer ? answer.elapsedMs : null),
        ].join(","),
      );
    }
  }
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}
