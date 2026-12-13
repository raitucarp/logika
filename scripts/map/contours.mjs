/** Marching squares: turns a sampled field into closed outline rings, then into SVG path data. */
import { range, sum } from "lodash-es";

// For each corner case, the pairs of cell edges a contour crosses (t, r, b, l = top, right, bottom, left).
const CASES = {
  1: [["l", "b"]], 2: [["b", "r"]], 3: [["l", "r"]], 4: [["t", "r"]], 6: [["t", "b"]], 7: [["l", "t"]],
  8: [["l", "t"]], 9: [["t", "b"]], 11: [["t", "r"]], 12: [["l", "r"]], 13: [["b", "r"]], 14: [["l", "b"]],
};
// Saddles: [centre below level, centre above level]; the centre decides which corners stay joined.
const SADDLE = { 5: [[["l", "b"], ["t", "r"]], [["l", "t"], ["b", "r"]]], 10: [[["l", "t"], ["b", "r"]], [["l", "b"], ["t", "r"]]] };

/** Every closed ring where `field` crosses `level`, in world units. */
export const traceRings = (grid, field, level) => {
  const { nx, ny, step } = grid;
  const at = (i, j) => (i <= 0 || j <= 0 || i >= nx - 1 || j >= ny - 1 ? -9 : field[j * nx + i]);
  const cross = (v0, v1) => (level - v0) / (v1 - v0);
  const point = (i, j, side) => {
    const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
    const [x, y] = [i * step, j * step];
    return {
      t: [`h${j * nx + i}`, x + cross(a, b) * step, y],
      b: [`h${(j + 1) * nx + i}`, x + cross(d, c) * step, y + step],
      l: [`v${j * nx + i}`, x, y + cross(a, d) * step],
      r: [`v${j * nx + i + 1}`, x + step, y + cross(b, c) * step],
    }[side];
  };
  const segments = range(nx - 1).flatMap((i) =>
    range(ny - 1).flatMap((j) => {
      const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      const idx = (a > level) * 8 + (b > level) * 4 + (c > level) * 2 + (d > level);
      const pairs = SADDLE[idx] ? SADDLE[idx][(a + b + c + d) / 4 > level ? 1 : 0] : (CASES[idx] ?? []);
      return pairs.map(([s0, s1]) => [point(i, j, s0), point(i, j, s1)]);
    })
  );
  return stitch(segments);
};

/** Joins segments that share an edge point into closed rings. */
const stitch = (segments) => {
  const pos = new Map(segments.flatMap(([p, q]) => [[p[0], [p[1], p[2]]], [q[0], [q[1], q[2]]]]));
  const adj = segments.reduce((m, [[ka], [kb]]) => m.set(ka, [...(m.get(ka) ?? []), kb]).set(kb, [...(m.get(kb) ?? []), ka]), new Map());
  const seen = new Set();
  const walk = function* (start) {
    let prev = null;
    let cur = start;
    while (cur && !seen.has(cur)) {
      seen.add(cur);
      yield pos.get(cur);
      const next = (adj.get(cur) ?? []).find((k) => k !== prev && !seen.has(k));
      [prev, cur] = [cur, next];
    }
  };
  return [...adj.keys()].filter((k) => !seen.has(k)).map((k) => (seen.has(k) ? [] : [...walk(k)])).filter((r) => r.length > 3);
};

export const ringArea = (ring) =>
  Math.abs(sum(ring.map(([x, y], i) => {
    const [x2, y2] = ring[(i + 1) % ring.length];
    return x * y2 - x2 * y;
  }))) / 2;

/** Douglas–Peucker: drops points that sit within `eps` of the line through their neighbours. */
export const simplify = (pts, eps) => {
  if (pts.length < 3) return pts;
  const [ax, ay] = pts[0];
  const [bx, by] = pts[pts.length - 1];
  const len = Math.hypot(bx - ax, by - ay) || 1;
  const dists = pts.map(([x, y]) => Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / len);
  const far = dists.reduce((best, d, i) => (i > 0 && i < pts.length - 1 && d > dists[best] ? i : best), 1);
  return dists[far] <= eps ? [pts[0], pts[pts.length - 1]] : [...simplify(pts.slice(0, far + 1), eps).slice(0, -1), ...simplify(pts.slice(far), eps)];
};

/** A closed ring is split at its point farthest from the start, so both halves have a real baseline. */
const simplifyRing = (ring, eps) => {
  const [x0, y0] = ring[0];
  const far = ring.reduce((best, [x, y], i) => ((x - x0) ** 2 + (y - y0) ** 2 > (ring[best][0] - x0) ** 2 + (ring[best][1] - y0) ** 2 ? i : best), 0);
  return [...simplify(ring.slice(0, far + 1), eps).slice(0, -1), ...simplify([...ring.slice(far), ring[0]], eps).slice(0, -1)];
};

/** Chaikin corner cutting: one pass rounds off the grid's straight steps. */
export const smooth = (ring) =>
  ring.flatMap(([x, y], i) => {
    const [x2, y2] = ring[(i + 1) % ring.length];
    return [[0.75 * x + 0.25 * x2, 0.75 * y + 0.25 * y2], [0.25 * x + 0.75 * x2, 0.25 * y + 0.75 * y2]];
  });

const r1 = (v) => Math.round(v * 10) / 10;

export const ringsToPath = (rings, { minArea = 0, eps = 0.5 } = {}) =>
  rings
    .filter((ring) => ringArea(ring) >= minArea)
    .map((ring) => smooth(simplifyRing(ring, eps)))
    .filter((ring) => ring.length > 2)
    .map((ring) => `M${ring.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L")}Z`)
    .join("");
