const EXAMPLES = [
  "Explain what a race condition is, simply",
  "Give me 3 taglines for a coffee shop",
  "What's the difference between let and const?",
];

export default function EmptyState({
  onPick,
}: {
  onPick: (text: string) => void;
}) {
  return (
    <div className="empty-state">
      <h2>No messages yet</h2>
      <p>Ask anything, or try one of these:</p>
      {EXAMPLES.map((ex) => (
        <button key={ex} className="example-chip" onClick={() => onPick(ex)}>
          {ex}
        </button>
      ))}
    </div>
  );
}
