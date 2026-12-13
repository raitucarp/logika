/** Routes between realms: gentle curves, marked as sea lanes when most of the way runs over water. */
import { range } from "lodash-es";

const r1 = (v) => Math.round(v * 10) / 10;

export const planRoutes = (grid, realms, pairs) => {
  const byId = Object.fromEntries(realms.map((r) => [r.id, r]));
  const elevationAt = (x, y) =>
    grid.e[Math.round(y / grid.step) * grid.nx + Math.round(x / grid.step)] ?? -1;

  return pairs
    .filter(([a, b]) => byId[a] && byId[b])
    .map(([a, b], i) => {
      const [p, q] = [byId[a], byId[b]];
      const len = Math.hypot(q.x - p.x, q.y - p.y);
      const bend = (i % 2 ? 1 : -1) * len * 0.16;
      const [mx, my] = [(p.x + q.x) / 2 - ((q.y - p.y) / len) * bend, (p.y + q.y) / 2 + ((q.x - p.x) / len) * bend];
      const at = (t) => [
        (1 - t) ** 2 * p.x + 2 * (1 - t) * t * mx + t * t * q.x,
        (1 - t) ** 2 * p.y + 2 * (1 - t) * t * my + t * t * q.y,
      ];
      // Start and stop clear of both medallions.
      const trim = Math.min(0.3, 34 / len);
      const pts = range(0, 25).map((k) => at(trim + ((1 - 2 * trim) * k) / 24));
      const wet = pts.filter(([x, y]) => elevationAt(x, y) <= 0).length / pts.length;
      return { from: a, to: b, sea: wet > 0.35, d: `M${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L")}` };
    });
};
