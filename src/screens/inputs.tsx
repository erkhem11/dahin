import { useId, useState } from "react";
import { shuffle } from "../lib/shuffle";

type ChoiceProps = { options: string[]; given: string; onChange: (option: string) => void };

export function ChoiceInput({ options, given, onChange }: ChoiceProps) {
  const name = useId();
  // Shuffled once, when the question opens, so options do not move while you answer.
  const [shuffled] = useState(() => shuffle(options));
  return shuffled.map((option) => (
    <label key={option} className="option">
      <input
        type="radio"
        name={name}
        required
        checked={given === option}
        onChange={() => onChange(option)}
      />{" "}
      {option}
    </label>
  ));
}

export function TypeInput({ given, onChange }: { given: string; onChange: (text: string) => void }) {
  return (
    <label className="field">
      Your answer{" "}
      <input
        type="text"
        required
        value={given}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
    </label>
  );
}

type BuildProps = { tiles: string[]; onChange: (answer: string) => void };

// Tiles are remembered by position, because the same text can appear on two tiles.
export function BuildInput({ tiles, onChange }: BuildProps) {
  const [picked, setPicked] = useState<number[]>([]);
  const textOf = (positions: number[]) => positions.map((position) => tiles[position]).join("\n");

  function toggle(tile: number) {
    const next = picked.includes(tile) ? picked.filter((other) => other !== tile) : [...picked, tile];
    setPicked(next);
    onChange(textOf(next));
  }

  return (
    <>
      <p>Press the tiles in the right order. Press a tile again to take it back. Not all may be needed.</p>
      <div className="tiles">
        {tiles.map((tile, index) => (
          <button key={index} type="button" aria-pressed={picked.includes(index)} onClick={() => toggle(index)}>
            {picked.includes(index) && `${picked.indexOf(index) + 1}. `}
            {tile}
          </button>
        ))}
      </div>
      <p>Your answer:</p>
      <pre aria-live="polite">{textOf(picked) || "(empty)"}</pre>
    </>
  );
}
