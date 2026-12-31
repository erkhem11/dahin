import { useEffect, useRef } from "react";

// Moves the keyboard focus to the top of a new screen or page.
export function FocusHeading({ children }: { children: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <h1 ref={heading} tabIndex={-1}>
      {children}
    </h1>
  );
}
