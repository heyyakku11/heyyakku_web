/** Placeholder in the shape of a vote card, shown while the card loads. */
export function VoteSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="vote-skeleton">
      <div className="shimmer" style={{ width: 110, height: 26, borderRadius: 999 }} />
      <div className="shimmer" style={{ width: '90%', height: 28 }} />
      <div className="shimmer" style={{ width: '60%', height: 28, marginBottom: 12 }} />
      {[0, 1, 2, 3].map((row) => (
        <div key={row} className="shimmer" style={{ height: 56 }} />
      ))}
      <div className="shimmer" style={{ height: 52, borderRadius: 999, marginTop: 12 }} />
    </div>
  );
}
