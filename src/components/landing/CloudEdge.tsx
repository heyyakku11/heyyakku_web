/**
 * Scalloped "cloud" edge at the bottom of the hero (drawn at 1440 x 110).
 * Back layer: soft-pink round bumps of uneven height with pointed valleys.
 * Front layer: wide, flat cream bumps that blend into the page background.
 */
const W = 1440;
const H = 110;

/** One bump per pair of neighbouring points. `valleys` are [x, y] points, `peaks` the top y of each bump. */
function bumpPath(valleys: Array<[number, number]>, peaks: number[], handle: number) {
  const [startX, startY] = valleys[0];
  let d = `M${startX} ${H + 2} V${startY}`;
  for (let i = 1; i < valleys.length; i += 1) {
    const [x0, y0] = valleys[i - 1];
    const [x1, y1] = valleys[i];
    // Cubic control height so the curve's peak lands on `peaks[i - 1]` (peak = 0.125 * (y0 + y1) + 0.75 * c).
    const c = (peaks[i - 1] - 0.125 * (y0 + y1)) / 0.75;
    const w = x1 - x0;
    d += ` C${x0 + w * handle} ${c} ${x1 - w * handle} ${c} ${x1} ${y1}`;
  }
  return `${d} V${H + 2} Z`;
}

// Pink back layer
const PINK_VALLEYS: Array<[number, number]> = [
  [-40, 88], [220, 50], [444, 45], [674, 60], [910, 52], [1140, 46], [1370, 58], [1600, 50],
];
const PINK_PEAKS = [18, 5, 10, 22, 6, 12, 20];

// Cream front layer
const CREAM_VALLEYS: Array<[number, number]> = [
  [-30, 86], [260, 86], [522, 86], [786, 86], [1048, 86], [1310, 86], [1572, 86],
];
const CREAM_PEAKS = [62, 58, 62, 60, 58, 62];

export function CloudEdge() {
  return (
    <svg
      className="landing-cloud-edge"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <path d={bumpPath(PINK_VALLEYS, PINK_PEAKS, 0.14)} fill="var(--landing-pink-soft)" />
      <path d={bumpPath(CREAM_VALLEYS, CREAM_PEAKS, 0.22)} fill="var(--landing-bg)" />
    </svg>
  );
}

export default CloudEdge;
