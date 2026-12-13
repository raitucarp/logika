/** Layers the world into one static SVG: sea, depth lines, land tints, contours, borders and marks. */
import { range } from "lodash-es";
import { ringsToPath, traceRings } from "./contours.mjs";
import { drawGlyphs } from "./glyphs.mjs";
import { INK } from "./palette.mjs";

const BAND_LEVELS = [0.2, 0.32, 0.46, 0.6];
const DEPTHS = [
  { level: -0.05, width: 1.3, opacity: 0.55 },
  { level: -0.11, width: 1, opacity: 0.38 },
  { level: -0.19, width: 0.9, opacity: 0.24 },
  { level: -0.29, width: 0.8, opacity: 0.14 },
];

/** Land above a relief threshold, kept inside the coastline. */
const band = (grid, level) => Float32Array.from({ length: grid.N }, (_, k) => Math.min(grid.e[k] * 3, grid.h[k] - level));

const compass = (cx, cy, r) => {
  const star = (len, w, rot, fill) =>
    range(4).map((i) => {
      const a = rot + (i * Math.PI) / 2;
      const [tx, ty] = [cx + Math.cos(a) * len, cy + Math.sin(a) * len];
      const [lx, ly] = [cx + Math.cos(a + Math.PI / 2) * w, cy + Math.sin(a + Math.PI / 2) * w];
      const [rx, ry] = [cx + Math.cos(a - Math.PI / 2) * w, cy + Math.sin(a - Math.PI / 2) * w];
      return `<path d="M${lx} ${ly}L${tx} ${ty}L${rx} ${ry}Z" fill="${fill}" stroke="${INK.line}" stroke-width="0.8"/>`;
    }).join("");
  const rays = range(16).map((i) => {
    const a = (i * Math.PI) / 8;
    return `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(a) * 900}" y2="${cy + Math.sin(a) * 900}"/>`;
  }).join("");
  return (
    `<g stroke="${INK.sea}" stroke-width="0.6" opacity="0.18">${rays}</g>` +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${INK.paper}" stroke="${INK.gold}" stroke-width="1.6"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r * 0.8}" fill="none" stroke="${INK.gold}" stroke-width="0.8" stroke-dasharray="2 3"/>` +
    star(r * 0.62, r * 0.12, Math.PI / 4, INK.peakShade) +
    star(r * 0.95, r * 0.16, -Math.PI / 2, INK.gold) +
    `<circle cx="${cx}" cy="${cy}" r="${r * 0.08}" fill="${INK.line}"/>`
  );
};

export const renderTerrain = (grid, realms, provinces, spec) => {
  const { width: W, height: H } = grid;
  const coast = ringsToPath(traceRings(grid, grid.e, 0), { minArea: 60 });
  const depths = DEPTHS.map(({ level, width, opacity }) =>
    `<path d="${ringsToPath(traceRings(grid, grid.e, level), { minArea: 200 })}" fill="none" stroke="${INK.shore}" stroke-width="${width}" opacity="${opacity}"/>`
  ).join("");
  const bands = BAND_LEVELS.map((level, i) => {
    const d = ringsToPath(traceRings(grid, band(grid, level), 0), { minArea: 120 });
    return `<path d="${d}" fill="${INK.bands[i]}" fill-rule="evenodd"/><path d="${d}" fill="none" stroke="${INK.contour}" stroke-width="0.7" opacity="0.4"/>`;
  }).join("");
  const borders = provinces.map((p) => `<path d="${p.d}"/>`).join("");
  const marks = drawGlyphs(grid, realms, spec.seed);
  const { compassAt } = spec;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
<radialGradient id="sea" cx="50%" cy="50%" r="75%"><stop offset="0" stop-color="${INK.seaFill}"/><stop offset="1" stop-color="${INK.seaDeep}"/></radialGradient>
<mask id="inland"><path d="${coast}" fill="#fff" fill-rule="evenodd" stroke="#000" stroke-width="9"/></mask>
</defs>
<rect width="${W}" height="${H}" fill="url(#sea)"/>
${compass(compassAt.x, compassAt.y, compassAt.r)}
${marks.sea}
${depths}
<path d="${coast}" fill="none" stroke="${INK.shore}" stroke-width="7" opacity="0.22" stroke-linejoin="round"/>
<path d="${coast}" fill="${INK.paper}" fill-rule="evenodd"/>
${bands}
<g mask="url(#inland)" fill="none" stroke="${INK.border}" stroke-width="1.4" stroke-dasharray="5 4" opacity="0.7">${borders}</g>
${marks.land}
<path d="${coast}" fill="none" stroke="${INK.coast}" stroke-width="1.7" stroke-linejoin="round"/>
</svg>
`;
};
