/**
 * The bandana I9kBandanaAvatar draws over the eyes: two openings and, on the
 * right, a knot with two tails. `o` is the bandana's colour, `l` its light edge,
 * `d` its dark edge, `k` the knot's shadow and `.` nothing.
 *
 * The component's draw-pixels keyframes step over these 22 columns and 7 rows,
 * so a drawing of another size needs new ones.
 */
export const BANDANA_PIXELS: readonly string[] = [
  '..llllllllllllll....ll',
  '.looooooooooooool.lloo',
  'looo....oo....oooloo..',
  'oo......oo......okk...',
  'oooo....oo....oooloo..',
  '.oooooooooooooood.oood',
  '..dddddd..dddddd....dd',
];
