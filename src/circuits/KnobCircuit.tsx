import { useState } from "react";
import { brightnessPercent, KNOB_MAX, knobToPwm } from "../lib/circuits";
import { Board, Led, Resistor, Wire } from "./parts";

export function KnobCircuit() {
  const [value, setValue] = useState(400);
  const pwm = knobToPwm(value);
  const angle = (value / KNOB_MAX) * 270 - 135;

  return (
    <>
      <svg
        viewBox="0 0 360 200"
        role="img"
        aria-label="A knob between 5V and GND is connected to A0. Pin 9 goes through a resistor and an LED to GND."
      >
        <Board height={170}>Arduino</Board>
        <text x="75" y="74">pin 9</text>
        <text x="90" y="144">A0</text>
        <Wire points="115,70 280,70 280,95" />
        <Resistor x={150} y={70} label="220 ohm" />
        <Led x={280} y={70} brightness={pwm / 255} />
        <text x="280" y="110" textAnchor="middle">GND</text>

        <Wire points="115,140 225,140" />
        <Wire points="225,155 170,155" />
        <Wire points="225,155 285,155" />
        <text x="145" y="160">5V</text>
        <text x="290" y="160">GND</text>
        <circle cx="225" cy="150" r="25" fill="var(--surface)" stroke="currentColor" />
        <line x1="225" y1="150" x2="225" y2="128" stroke="currentColor" strokeWidth="3" transform={`rotate(${angle} 225 150)`} />
        <text x="225" y="192" textAnchor="middle">knob</text>
      </svg>
      <label className="slider">
        Turn the knob
        <input
          type="range"
          min="0"
          max={KNOB_MAX}
          value={value}
          onChange={(event) => setValue(event.target.valueAsNumber)}
        />
      </label>
      <p>
        analogRead(A0) gives <strong>{value}</strong>. {value} / 4 is <strong>{pwm}</strong>. LED brightness:{" "}
        <strong>{brightnessPercent(pwm)}%</strong>
      </p>
    </>
  );
}
