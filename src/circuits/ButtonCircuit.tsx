import { useEffect, useState, type KeyboardEvent, type PointerEvent } from "react";
import { isFloating, readButton, type ButtonMode } from "../lib/circuits";
import { Board, Wire } from "./parts";

const MODES: ButtonMode[] = ["INPUT", "INPUT_PULLUP"];
const NEW_READING_MS = 600;

export function ButtonCircuit() {
  const [mode, setMode] = useState<ButtonMode>("INPUT");
  const [pressed, setPressed] = useState(false);
  const [chance, setChance] = useState(0);

  const floating = isFloating(mode, pressed);
  const reading = readButton(mode, pressed, chance);

  useEffect(() => {
    if (!floating) return;
    const timer = setInterval(() => setChance(Math.random()), NEW_READING_MS);
    return () => clearInterval(timer);
  }, [floating]);

  function pointerDown(event: PointerEvent<HTMLButtonElement>) {
    // Keep getting events when the finger slides off the button.
    event.currentTarget.setPointerCapture(event.pointerId);
    setPressed(true);
  }

  function key(event: KeyboardEvent, down: boolean) {
    if (event.key === " " || event.key === "Enter") setPressed(down);
  }

  return (
    <>
      <svg viewBox="0 0 360 170" role="img" aria-label="Pin 2 goes through a button to GND">
        <Board height={140}>Arduino</Board>
        <text x="62" y="89">pin 2</text>
        <text x="80" y="149">GND</text>
        <Wire points="115,85 200,85" />
        <Wire points={pressed ? "200,85 250,85" : "200,85 245,65"} />
        <Wire points="250,85 300,85 300,145 115,145" />
        <circle cx="200" cy="85" r="4" />
        <circle cx="250" cy="85" r="4" />
        <text x="225" y="110" textAnchor="middle">button</text>
        {mode === "INPUT_PULLUP" && (
          <>
            <text x="93" y="36">5V</text>
            <Wire points="104,40 104,85 115,85" />
            <rect x="99" y="48" width="10" height="24" fill="var(--surface)" stroke="currentColor" />
            <text x="122" y="64">inside resistor</text>
          </>
        )}
      </svg>

      <fieldset>
        <legend>pinMode(2, ...)</legend>
        {MODES.map((each) => (
          <label key={each} className="option">
            <input type="radio" name="button-mode" checked={mode === each} onChange={() => setMode(each)} /> {each}
          </label>
        ))}
      </fieldset>

      <button
        type="button"
        className="hold"
        onPointerDown={pointerDown}
        onPointerUp={() => setPressed(false)}
        onPointerCancel={() => setPressed(false)}
        onKeyDown={(event) => key(event, true)}
        onKeyUp={(event) => key(event, false)}
        onBlur={() => setPressed(false)}
        onContextMenu={(event) => event.preventDefault()}
      >
        Hold to press the button
      </button>
      <p>
        The button is {pressed ? "pressed" : "not pressed"}. digitalRead(2) gives <strong>{reading}</strong>
        {floating && " (unstable: nothing holds the pin, so it keeps changing)"}
      </p>
    </>
  );
}
