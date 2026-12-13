/** The world as sampled fields: elevation (land above 0), relief for hills, and which realm owns each spot. */
import { flatMap, groupBy, maxBy, minBy, range } from "lodash-es";
import { fbm, makeNoise, makeRng, ridged, smoothstep } from "./noise.mjs";

const gauss = (dx, dy, r) => Math.exp(-(dx * dx + dy * dy) / (r * r));

/** Land blobs: one per realm, a scatter of islets for an archipelago. */
const makeBlobs = (realms, rng) =>
  flatMap(realms, (realm) =>
    realm.kind === "archipelago"
      ? range(7).map((i) => {
          const angle = (i / 7) * Math.PI * 2 + rng() * 0.7;
          const dist = i === 0 ? 0 : realm.r * (1.2 + rng() * 1.1);
          return {
            x: realm.x + Math.cos(angle) * dist * 1.3,
            y: realm.y + Math.sin(angle) * dist * 0.62,
            r: realm.r * (i === 0 ? 0.95 : 0.42 + rng() * 0.38),
          };
        })
      : [{ x: realm.x, y: realm.y, r: realm.r * (realm.kind === "island" ? 0.95 : 1) }]
  );

/** Gaussian ridge along a segment: the land bridge that joins two neighbouring realms. */
const capsule = (x, y, a, b) => {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const t = Math.min(1, Math.max(0, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy)));
  return gauss(x - (a.x + t * dx), y - (a.y + t * dy), Math.min(a.r, b.r) * 0.62);
};

export const makeWorld = ({ width, height, seed, realms, joins = [] }, step) => {
  const shape = fbm(makeNoise(seed), 5);
  const crest = ridged(makeNoise(seed + 1), 4);
  const warpX = fbm(makeNoise(seed + 2), 3);
  const warpY = fbm(makeNoise(seed + 3), 3);
  const coastX = fbm(makeNoise(seed + 6), 4);
  const coastY = fbm(makeNoise(seed + 7), 4);
  const blobs = makeBlobs(realms, makeRng(seed + 9));
  const byId = Object.fromEntries(realms.map((r) => [r.id, r]));
  const bridges = joins.map(([a, b]) => [byId[a], byId[b]]).filter(([a, b]) => a && b);

  // Coordinates are warped before the blobs are measured, so coasts wander into bays and headlands.
  const elevation = (x, y) => {
    const [qx, qy] = [
      x + 85 * coastX(x / 320, y / 320) + 34 * coastX(x / 105 + 13, y / 105 - 5),
      y + 85 * coastY(x / 320, y / 320) + 34 * coastY(x / 105 - 7, y / 105 + 11),
    ];
    const base = Math.max(...blobs.map((b) => gauss(qx - b.x, qy - b.y, b.r)), ...bridges.map(([a, b]) => capsule(qx, qy, a, b) * 0.92));
    const margin = Math.min(x, width - x, y, height - y);
    const edge = (1 - smoothstep(0, 120, margin)) * 0.9;
    const fine = 0.12 * shape(x / 70 + 9, y / 70 + 4) + 0.05 * shape(x / 28 - 3, y / 28 + 7);
    return base + 0.36 * shape(x / 300, y / 300) + fine - 0.47 - edge;
  };
  // Relief follows ridged noise, so highlands rise as chains rather than rings.
  const relief = (x, y, e) => {
    const lift = Math.max(...realms.map((r) => r.lift * gauss(x - r.x, y - r.y, r.r * 1.05)));
    const ridge = crest(x / 150, y / 150);
    return 0.3 * Math.max(e, 0) + lift * (0.2 + 1.1 * ridge ** 2) + 0.16 * crest(x / 85, y / 85) * smoothstep(0, 0.2, e);
  };

  const nx = Math.floor(width / step) + 1;
  const ny = Math.floor(height / step) + 1;
  const N = nx * ny;
  const xs = Float32Array.from({ length: N }, (_, k) => (k % nx) * step);
  const ys = Float32Array.from({ length: N }, (_, k) => Math.floor(k / nx) * step);
  const e = Float32Array.from({ length: N }, (_, k) => elevation(xs[k], ys[k]));
  const h = Float32Array.from({ length: N }, (_, k) => relief(xs[k], ys[k], e[k]));
  const wx = Float32Array.from({ length: N }, (_, k) => xs[k] + 55 * warpX(xs[k] / 230, ys[k] / 230));
  const wy = Float32Array.from({ length: N }, (_, k) => ys[k] + 55 * warpY(xs[k] / 230, ys[k] / 230));

  const comp = labelComponents(e, nx, ny);
  const cellOf = (x, y) => Math.round(y / step) * nx + Math.round(x / step);
  const byComp = groupBy(realms, (r) => comp[cellOf(r.x, r.y)]);
  const nearestTo = (k) => minBy(realms, (r) => (r.x - xs[k]) ** 2 + (r.y - ys[k]) ** 2);
  const firstCell = range(N).reduce((acc, k) => (comp[k] >= 0 && acc[comp[k]] === undefined ? { ...acc, [comp[k]]: k } : acc), {});
  const candidates = (c) => byComp[c] ?? [nearestTo(firstCell[c])];

  const provinceField = (id) =>
    Float32Array.from({ length: N }, (_, k) => {
      if (e[k] <= 0) return e[k] * 4;
      const cands = candidates(comp[k]);
      if (!cands.some((r) => r.id === id)) return -1;
      if (cands.length === 1) return e[k] * 4;
      const dist = (r) => Math.hypot(wx[k] - r.x, wy[k] - r.y);
      const own = dist(cands.find((r) => r.id === id));
      const rival = minBy(cands.filter((r) => r.id !== id), dist);
      return Math.min(e[k] * 4, (dist(rival) - own) / 30);
    });

  const strays = realms.filter((r) => e[cellOf(r.x, r.y)] <= 0).map((r) => r.id);
  const peak = maxBy(range(N), (k) => h[k]);
  return { width, height, step, nx, ny, N, xs, ys, e, h, provinceField, strays, peakHeight: h[peak] };
};

/** Flood-fills connected land cells; returns a component id per cell (-1 for sea). */
const labelComponents = (e, nx, ny) => {
  const comp = new Int32Array(nx * ny).fill(-1);
  const stack = new Int32Array(nx * ny);
  let count = 0;
  const neighbours = (k) => [k - 1, k + 1, k - nx, k + nx].filter((n) => n >= 0 && n < nx * ny && Math.abs((n % nx) - (k % nx)) <= 1);
  range(nx * ny).forEach((start) => {
    if (e[start] <= 0 || comp[start] >= 0) return;
    let top = 0;
    stack[top++] = start;
    comp[start] = count;
    while (top > 0) {
      const k = stack[--top];
      neighbours(k).forEach((n) => {
        if (e[n] > 0 && comp[n] < 0) {
          comp[n] = count;
          stack[top++] = n;
        }
      });
    }
    count += 1;
  });
  return comp;
};
