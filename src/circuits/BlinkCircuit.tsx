import { useEffect, useState } from "react";
import { BLINK_MS, blinkTime } from "../lib/circuits";
import { Board, Led, Resistor, Wire } from "./parts";

export function BlinkCircuit() {
  const [onTime, setOnTime] = useState(1000);
  const [offTime, setOffTime] = useState(1000);
  const [lit, setLit] = useState(true);
  const [running, setRunning] = useState(() => !prefersReducedMotion());

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setLit(!lit), lit ? onTime : offTime);
    return () => clearTimeout(timer);
  }, [lit, onTime, offTime, running]);

  return (
    <>
      <svg viewBox="0 0 360 150" role="img" aria-label="Pin 13 goes through a 220 ohm resistor and an LED to GND">
        <Board height={110}>Arduino</Board>
        <text x="70" y="69">pin 13</text>
        <text x="80" y="119">GND</text>
        <Wire points="115,65 280,65 280,115 115,115" />
        <Resistor x={160} y={65} label="220 ohm" />
        <Led x={280} y={65} brightness={lit ? 1 : 0} />
        <text x="305" y="70">{lit ? "on" : "off"}</text>
      </svg>
      <TimeSlider label="On time" value={onTime} onChange={setOnTime} />
      <TimeSlider label="Off time" value={offTime} onChange={setOffTime} />
      <button type="button" onClick={() => setRunning(!running)}>
        {running ? "Stop" : "Start"}
      </button>
    </>
  );
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

type SliderProps = { label: string; value: number; onChange: (ms: number) => void };

function TimeSlider({ label, value, onChange }: SliderProps) {
  return (
    <label className="slider">
      {label}: delay({value})
      <input
        type="range"
        {...BLINK_MS}
        value={value}
        aria-valuetext={`${value} milliseconds`}
        onChange={(event) => onChange(blinkTime(event.target.valueAsNumber))}
      />
    </label>
  );
}
