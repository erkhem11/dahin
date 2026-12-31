import { useEffect, useRef } from "react";

// Moves the keyboard focus to the top of a new screen, page or section.
export function FocusHeading({ children, level = 1 }: { children: string; level?: 1 | 2 }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <Heading ref={heading} tabIndex={-1}>
      {children}
    </Heading>
  );
}
