/** Tiny SVG line chart of judge scores per round (0..1). */
export default function ScoreSpark({ scores }: { scores: number[] }) {
  if (scores.length === 0) return null;
  const w = 160, h = 40, pad = 4;
  const x = (i: number) => (scores.length === 1 ? w / 2 : pad + (i * (w - 2 * pad)) / (scores.length - 1));
  const y = (s: number) => h - pad - s * (h - 2 * pad);
  const pts = scores.map((s, i) => `${x(i)},${y(s)}`).join(" ");
  const label = `Judge scores by round: ${scores.map((s) => s.toFixed(2)).join(", ")}`;
  return (
    <svg role="img" aria-label={label} width={w} height={h} className="text-indigo-500">
      <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="2" />
      {scores.map((s, i) => <circle key={i} cx={x(i)} cy={y(s)} r="3" fill="currentColor" />)}
    </svg>
  );
}
