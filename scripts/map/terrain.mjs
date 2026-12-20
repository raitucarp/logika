/** Layers the world into one static SVG: sea, depth lines, land tints, contours, borders and marks. */
import { range } from "lodash-es";
import { traceRings } from "./contours.mjs";
import { drawGlyphs } from "./glyphs.mjs";
import { INK } from "./palette.mjs";
import { ringsToPath } from "./ring-paths.mjs";

const BAND_LEVELS = [0.2, 0.32, 0.46, 0.6];
const DEPTHS = [
  { level: -0.05, width: 1.3, opacity: 0.55 },
  { level: -0.11, width: 1, opacity: 0.38 },
  { level: -0.19, width: 0.9, opacity: 0.24 },
  { level: -0.29, width: 0.8, opacity: 0.14 },
];

/** Land above a relief threshold, kept inside the coastline. */
const band = (grid, level) => {
  const measureReliefBand = (_, index) => Math.min(grid.elevations[index] * 3, grid.reliefs[index] - level);
  return Float32Array.from({ length: grid.cellCount }, measureReliefBand);
};

const compass = (centerX, centerY, radius) => {
  const star = (length, halfWidth, rotation, fill) => {
    const drawStarPoint = (index) => {
      const angle = rotation + (index * Math.PI) / 2;
      const [targetX, targetY] = [centerX + Math.cos(angle) * length, centerY + Math.sin(angle) * length];
      const [labelX, labelY] = [
        centerX + Math.cos(angle + Math.PI / 2) * halfWidth,
        centerY + Math.sin(angle + Math.PI / 2) * halfWidth,
      ];
      const [radiusX, radiusY] = [
        centerX + Math.cos(angle - Math.PI / 2) * halfWidth,
        centerY + Math.sin(angle - Math.PI / 2) * halfWidth,
      ];
      return `<path d="M${labelX} ${labelY}L${targetX} ${targetY}L${radiusX} ${radiusY}Z" fill="${fill}" stroke="${INK.line}" stroke-width="0.8"/>`;
    };
    return range(4).map(drawStarPoint).join("");
  };
  const createRay = (index) => {
    const angle = (index * Math.PI) / 8;
    return `<line x1="${centerX}" y1="${centerY}" x2="${centerX + Math.cos(angle) * 900}" y2="${centerY + Math.sin(angle) * 900}"/>`;
  };
  const rays = range(16).map(createRay).join("");
  return (
    `<g stroke="${INK.sea}" stroke-width="0.6" opacity="0.18">${rays}</g>` +
    `<circle cx="${centerX}" cy="${centerY}" r="${radius}" fill="${INK.paper}" stroke="${INK.gold}" stroke-width="1.6"/>` +
    `<circle cx="${centerX}" cy="${centerY}" r="${radius * 0.8}" fill="none" stroke="${INK.gold}" stroke-width="0.8" stroke-dasharray="2 3"/>` +
    star(radius * 0.62, radius * 0.12, Math.PI / 4, INK.peakShade) +
    star(radius * 0.95, radius * 0.16, -Math.PI / 2, INK.gold) +
    `<circle cx="${centerX}" cy="${centerY}" r="${radius * 0.08}" fill="${INK.line}"/>`
  );
};

const createBorder = (province) => `<path d="${province.pathData}"/>`;

export const renderTerrain = (grid, realms, provinces, specification) => {
  const { width: gridWidth, height: gridHeight } = grid;
  const coast = ringsToPath(traceRings(grid, grid.elevations, 0), { minArea: 60 });
  const createDepth = ({ level, width, opacity }) =>
    `<path d="${ringsToPath(traceRings(grid, grid.elevations, level), { minArea: 200 })}" fill="none" stroke="${INK.shore}" stroke-width="${width}" opacity="${opacity}"/>`;
  const depths = DEPTHS.map(createDepth).join("");
  const createBand = (level, index) => {
    const bandPath = ringsToPath(traceRings(grid, band(grid, level), 0), { minArea: 120 });
    return `<path d="${bandPath}" fill="${INK.bands[index]}" fill-rule="evenodd"/><path d="${bandPath}" fill="none" stroke="${INK.contour}" stroke-width="0.7" opacity="0.4"/>`;
  };
  const bands = BAND_LEVELS.map(createBand).join("");
  const borders = provinces.map(createBorder).join("");
  const marks = drawGlyphs(grid, realms, specification.seed);
  const { compassAt } = specification;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${gridWidth} ${gridHeight}" width="${gridWidth}" height="${gridHeight}">
<defs>
<radialGradient id="sea" cx="50%" cy="50%" r="75%"><stop offset="0" stop-color="${INK.seaFill}"/><stop offset="1" stop-color="${INK.seaDeep}"/></radialGradient>
<mask id="inland"><path d="${coast}" fill="#fff" fill-rule="evenodd" stroke="#000" stroke-width="9"/></mask>
</defs>
<rect width="${gridWidth}" height="${gridHeight}" fill="url(#sea)"/>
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
