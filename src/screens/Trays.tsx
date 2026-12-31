import type { BoxCount } from "../lib/progress";
import { DAYS_UNTIL_REVIEW } from "../lib/srs";

const MOST_CARDS_DRAWN = 5;

// The five review boxes. Cards move to the right as you remember them.
export function Trays({ boxes }: { boxes: BoxCount[] }) {
  return (
    <ol className="trays" aria-label="Review boxes">
      {boxes.map(({ box, cards, due }) => {
        const days = DAYS_UNTIL_REVIEW[box];
        return (
          <li key={box} className="tray">
            <div className="stack" aria-hidden="true">
              {Array.from({ length: Math.min(cards, MOST_CARDS_DRAWN) }, (_, index) => (
                <span key={index} />
              ))}
            </div>
            <div className="front">
              <span className="box-name">Box {box}</span>
              <strong className="count">{cards}</strong>
              <span className="unit">{cards === 1 ? "card" : "cards"}</span>
              <span className={due > 0 ? "due some" : "due"}>{due} due</span>
            </div>
            <span className="wait">{days === 1 ? "1 day" : `${days} days`}</span>
          </li>
        );
      })}
    </ol>
  );
}
