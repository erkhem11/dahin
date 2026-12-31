export function BackButton({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button className="back" onClick={onClick}>
      <span aria-hidden="true">←</span> {children}
    </button>
  );
}
