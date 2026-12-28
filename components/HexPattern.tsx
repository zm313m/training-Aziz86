// Hexagons in the logo's grey and gold: [centre x, centre y, colour]
const cells: [number, number, string][] = [
  [50, 50, "#dfe1e1"],
  [146, 50, "var(--color-grey)"],
  [242, 50, "#dfe1e1"],
  [98, 133, "var(--color-gold)"],
  [194, 133, "var(--color-gold)"],
  [50, 216, "#dfe1e1"],
  [146, 216, "var(--color-grey)"],
  [242, 216, "#dfe1e1"],
];

export function HexPattern({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 292 266" aria-hidden="true" className={className}>
      {cells.map(([x, y, fill]) => (
        <path key={`${x}-${y}`} d={`M${x} ${y - 50}l43.3 25v50l-43.3 25-43.3-25v-50z`} fill={fill} />
      ))}
    </svg>
  );
}
