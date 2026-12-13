/** Hand-drawn map marks scattered by terrain: mountains, hills, groves and sea swells. */
import { flatMap, range, sortBy } from "lodash-es";
import { fbm, makeNoise, makeRng } from "./noise.mjs";
import { INK } from "./palette.mjs";

const r1 = (v) => Math.round(v * 10) / 10;

/** Nearest-sample lookup of a grid field at world coordinates. */
const sampler = (grid, field) => (x, y) => {
  const i = Math.min(grid.nx - 1, Math.max(0, Math.round(x / grid.step)));
  const j = Math.min(grid.ny - 1, Math.max(0, Math.round(y / grid.step)));
  return field[j * grid.nx + i];
};

/** Keeps marks off each realm's medallion and the name tag under it. */
const clearOfRealms = (realms) => (x, y) =>
  realms.every((r) => ((x - r.x) / 46) ** 2 + ((y - r.y - 22) / 62) ** 2 > 1);

const jittered = (grid, gap, rng) =>
  flatMap(range(gap / 2, grid.width, gap), (x) =>
    range(gap / 2, grid.height, gap).map((y) => [x + (rng() - 0.5) * gap * 0.9, y + (rng() - 0.5) * gap * 0.9])
  );

const mountain = (x, y, s) => {
  const [l, r, t, b] = [r1(x - s), r1(x + s), r1(y - s * 1.15), r1(y)];
  return (
    `<path d="M${l} ${b}L${r1(x)} ${t}L${r1(x + s * 0.12)} ${b}Z" fill="${INK.peakLight}"/>` +
    `<path d="M${r1(x)} ${t}L${r} ${b}L${r1(x + s * 0.12)} ${b}Z" fill="${INK.peakShade}"/>` +
    `<path d="M${l} ${b}L${r1(x)} ${t}L${r} ${b}" fill="none" stroke="${INK.line}" stroke-width="1.1" stroke-linejoin="round"/>`
  );
};

const hill = (x, y) =>
  `<path d="M${r1(x - 7)} ${r1(y)}Q${r1(x)} ${r1(y - 8)} ${r1(x + 7)} ${r1(y)}" fill="none" stroke="${INK.hill}" stroke-width="1.1" stroke-linecap="round"/>`;

const tree = (x, y, s) =>
  `<path d="M${r1(x)} ${r1(y)}V${r1(y - s * 0.9)}" stroke="${INK.line}" stroke-width="0.9"/>` +
  `<circle cx="${r1(x)}" cy="${r1(y - s * 1.3)}" r="${r1(s * 0.75)}" fill="${INK.grove}" stroke="${INK.line}" stroke-width="0.7"/>`;

const swell = (x, y) =>
  `<path d="M${r1(x - 9)} ${r1(y)}q4.5 -4 9 0t9 0" fill="none" stroke="${INK.sea}" stroke-width="1" stroke-linecap="round" opacity="0.45"/>`;

export const drawGlyphs = (grid, realms, seed) => {
  const rng = makeRng(seed + 21);
  const woods = fbm(makeNoise(seed + 5), 3);
  const elevation = sampler(grid, grid.e);
  const relief = sampler(grid, grid.h);
  const clear = clearOfRealms(realms);

  const land = jittered(grid, 21, rng)
    .filter(([x, y]) => elevation(x, y) > 0.04 && clear(x, y))
    .map(([x, y]) => ({ x, y, h: relief(x, y), w: woods(x / 140, y / 140) }));
  const marks = [
    ...land.filter((p) => p.h > 0.46).map((p) => ({ y: p.y, svg: mountain(p.x, p.y, 8 + Math.min(10, (p.h - 0.46) * 30)) })),
    ...land.filter((p) => p.h > 0.3 && p.h <= 0.46 && rng() < 0.4).map((p) => ({ y: p.y, svg: hill(p.x, p.y) })),
    ...land
      .filter((p) => p.h <= 0.3 && p.w > 0.14)
      .flatMap((p) => range(3).map((i) => ({ y: p.y + (i - 1) * 3, svg: tree(p.x + (i - 1) * 7, p.y + (i % 2) * 4, 5 + rng() * 2) }))),
  ];
  const sea = jittered(grid, 64, rng)
    .filter(([x, y]) => elevation(x, y) < -0.26 && rng() < 0.5)
    .map(([x, y]) => swell(x, y));
  return { land: sortBy(marks, "y").map((m) => m.svg).join(""), sea: sea.join("") };
};
