import { wave as w } from "./tokens.json";
// Coordinates are in the type study's 1,000-unit design space, centred on y = 0.
// Cache the original paths so only their vertical displacement changes per frame.
function sample(points: number[]) {
  const result = points.slice(0, 2);
  for (let i = 2; i < points.length; i += 2) {
    const u = points[i - 2],
      v = points[i - 1];
    const dx = points[i] - u,
      dy = points[i + 1] - v;
    const steps = Math.ceil(Math.hypot(dx, dy) / w.stride);
    for (let j = 1; j <= steps; j++) {
      result.push(u + (dx * j) / steps, v + (dy * j) / steps);
    }
  }
  return new Float32Array(result);
}

export function makeLines() {
  return Array.from({ length: w.layers }, (_, index) => {
    const a = index / (w.layers - 1);
    const oval = [];
    for (let j = 0; j <= w.ovalSegments; j++) {
      const angle = (2 * j * Math.PI) / w.ovalSegments;
      oval.push(470 + (128 - 72 * a) * Math.cos(angle), (121 - 61 * a) * Math.sin(angle));
    }
    return {
      v: sample([
        2 + 79 * a,
        -116,
        89 + 41 * a,
        115 - 69 * a,
        171 - 41 * a,
        115 - 69 * a,
        253 - 82 * a,
        -116,
      ]),
      i: sample([262 + 70 * a, -116, 262 + 70 * a, 116]),
      o: sample(oval),
      l: sample([608 + 71 * a, -116, 608 + 71 * a, 114 - 57 * a, 766, 114 - 57 * a]),
      a: sample([
        744 + 78 * a,
        116,
        830 + 41 * a,
        -116 + 69 * a,
        912 - 41 * a,
        -116 + 69 * a,
        998 - 78 * a,
        116,
      ]),
      bar: sample([810, 28 + 53 * a, 930, 28 + 53 * a]),
    };
  });
}
