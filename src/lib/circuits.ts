export type PinLevel = "HIGH" | "LOW";
export type ButtonMode = "INPUT" | "INPUT_PULLUP";

export const BLINK_MS = { min: 200, max: 2000, step: 100 }; // never faster, to avoid flashing
export const KNOB_MAX = 1023;

export function blinkTime(ms: number): number {
  if (!Number.isFinite(ms)) return BLINK_MS.min;
  return Math.min(BLINK_MS.max, Math.max(BLINK_MS.min, ms));
}

// The button connects the pin to GND. With INPUT and no press, nothing holds the pin.
export function isFloating(mode: ButtonMode, pressed: boolean): boolean {
  return mode === "INPUT" && !pressed;
}

// chance is a random number from 0 to 1. It only matters when the pin is floating.
export function readButton(mode: ButtonMode, pressed: boolean, chance: number): PinLevel {
  if (isFloating(mode, pressed)) return chance < 0.5 ? "LOW" : "HIGH";
  return pressed ? "LOW" : "HIGH";
}

// Like value / 4 in Arduino code: whole numbers drop the part after the point.
export function knobToPwm(value: number): number {
  return Math.floor(value / 4);
}

export function brightnessPercent(pwm: number): number {
  return Math.round((pwm / 255) * 100);
}
