// Signature visual: a segmented vertical gauge representing "fill level".
// Used for completion rates, capacity, and as an ambient loading motif.
export default function SiloGauge({ percent = 0, segments = 8, height = 40 }) {
  const filledCount = Math.round((percent / 100) * segments);
  return (
    <div className="silo-gauge" style={{ height }}>
      {Array.from({ length: segments }).map((_, i) => (
        <div key={i} className="silo-gauge__seg" data-filled={i < filledCount} />
      ))}
    </div>
  );
}
