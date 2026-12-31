type Place = { x: number; y: number };

// brightness goes from 0 (off) to 1 (full)
export function Led({ x, y, brightness }: Place & { brightness: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r="16" fill="var(--led-off)" stroke="currentColor" />
      <circle cx={x} cy={y} r="16" fill="red" opacity={brightness} />
      <text x={x} y={y - 24} textAnchor="middle">
        LED
      </text>
    </g>
  );
}

export function Board({ height, children }: { height: number; children: string }) {
  return (
    <g>
      <rect x="5" y="20" width="110" height={height} fill="var(--surface)" stroke="currentColor" />
      <text x="15" y="40">
        {children}
      </text>
    </g>
  );
}

export function Resistor({ x, y, label }: Place & { label: string }) {
  return (
    <g>
      <rect x={x} y={y - 7} width="50" height="14" fill="var(--surface)" stroke="currentColor" />
      <text x={x + 25} y={y - 14} textAnchor="middle">
        {label}
      </text>
    </g>
  );
}

export function Wire({ points }: { points: string }) {
  return <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2" />;
}
