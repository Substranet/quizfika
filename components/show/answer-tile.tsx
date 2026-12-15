const LETTERS = ["A", "B", "C", "D"] as const;

export type AnswerTileState = "idle" | "locked" | "correct" | "wrong" | "dim";

export function AnswerTile({
  index,
  label,
  state = "idle",
  disabled = false,
  onClick,
}: {
  index: number;
  label: string;
  state?: AnswerTileState;
  disabled?: boolean;
  onClick?: () => void;
}) {
  const letter = LETTERS[index] ?? String(index + 1);
  const stateClass =
    state === "locked"
      ? "answer-tile-locked"
      : state === "correct"
        ? "answer-tile-correct answer-correct"
        : state === "wrong"
          ? "answer-tile-wrong answer-wrong"
          : state === "dim"
            ? "answer-tile-dim"
            : "";
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`answer-tile ${stateClass}`}
    >
      <span className="answer-letter" aria-hidden="true">
        {letter}
      </span>
      <span>{label}</span>
    </button>
  );
}
