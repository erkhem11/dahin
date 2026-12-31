import type { Circuit } from "../lib/schema";
import { BlinkCircuit } from "./BlinkCircuit";
import { ButtonCircuit } from "./ButtonCircuit";
import { KnobCircuit } from "./KnobCircuit";

const CIRCUITS = { blink: BlinkCircuit, button: ButtonCircuit, knob: KnobCircuit };

export function CircuitView({ circuit }: { circuit: Circuit }) {
  const Chosen = CIRCUITS[circuit];
  return (
    <section>
      <h2>Try it</h2>
      <Chosen />
    </section>
  );
}
