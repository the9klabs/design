/**
 * One SVG path per ink of a drawing made of rows of characters, one character
 * a pixel and `.` for none. A run of equal pixels is one rectangle in its path.
 */
export function pixelInkPaths(rows: readonly string[]): [ink: string, d: string][] {
  const paths = new Map<string, string>();
  rows.forEach((row, y) => {
    for (const run of row.matchAll(/([^.])\1*/g)) {
      const ink = run[1]!;
      const width = run[0].length;
      paths.set(ink, `${paths.get(ink) ?? ''}M${run.index} ${y}h${width}v1h-${width}z`);
    }
  });
  return [...paths];
}
