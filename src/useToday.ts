import { useEffect, useState } from "react";
import { localDate } from "./lib/srs";

// Checks the date again when you come back to a tab that was left open overnight.
export function useToday(): string {
  const [today, setToday] = useState(() => localDate());
  useEffect(() => {
    const refresh = () => setToday(localDate());
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  return today;
}
