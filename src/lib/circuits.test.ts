import { expect, test } from "vitest";
import { blinkTime, brightnessPercent, isFloating, knobToPwm, readButton } from "./circuits";

test.each([
  [0, 200],
  [199, 200],
  [200, 200],
  [1000, 1000],
  [9999, 2000],
  [NaN, 200],
])("a blink time of %d becomes %d", (ms, expected) => {
  expect(blinkTime(ms)).toBe(expected);
});

test.each([
  [0, 0],
  [3, 0],
  [4, 1],
  [400, 100],
  [512, 128],
  [1023, 255],
])("knob value %i becomes %i", (value, pwm) => {
  expect(knobToPwm(value)).toBe(pwm);
});

test("brightness goes from 0 to 100 percent", () => {
  expect([0, 128, 255].map(brightnessPercent)).toEqual([0, 50, 100]);
});

test("a pressed button reads LOW in both modes", () => {
  for (const chance of [0, 0.9]) {
    expect(readButton("INPUT", true, chance)).toBe("LOW");
    expect(readButton("INPUT_PULLUP", true, chance)).toBe("LOW");
  }
});

test("INPUT_PULLUP holds the pin at HIGH when not pressed", () => {
  expect([0, 0.9].map((chance) => readButton("INPUT_PULLUP", false, chance))).toEqual(["HIGH", "HIGH"]);
});

test("INPUT can read either value when not pressed", () => {
  expect(isFloating("INPUT", false)).toBe(true);
  expect([0, 0.9].map((chance) => readButton("INPUT", false, chance))).toEqual(["LOW", "HIGH"]);
});
