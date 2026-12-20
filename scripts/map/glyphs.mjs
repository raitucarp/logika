/** Hand-drawn map marks scattered by terrain: mountains, hills, groves and sea swells. */
import { flatMap, range, sortBy } from "lodash-es";
import { fractalNoise, makeNoise, makeRandom } from "./noise.mjs";
import { INK } from "./palette.mjs";

const roundToTenth = (number) => Math.round(number * 10) / 10;

/** Nearest-sample lookup of a grid field at world coordinates. */
const sampler = (grid, field) => (x, y) => {
  const index = Math.min(grid.columnCount - 1, Math.max(0, Math.round(x / grid.step)));
  const innerIndex = Math.min(grid.rowCount - 1, Math.max(0, Math.round(y / grid.step)));
  return field[innerIndex * grid.columnCount + index];
};

/** Keeps marks off each realm's medallion and the name tag under it. */
const clearOfRealms = (realms) => (x, y) => {
  const isOutsideMedallion = (realm) => ((x - realm.x) / 46) ** 2 + ((y - realm.y - 22) / 62) ** 2 > 1;
  return realms.every(isOutsideMedallion);
};

const jittered = (grid, gap, nextRandom) => {
  const createJitteredColumn = (x) => {
    const createJitteredPoint = (y) => [x + (nextRandom() - 0.5) * gap * 0.9, y + (nextRandom() - 0.5) * gap * 0.9];
    return range(gap / 2, grid.height, gap).map(createJitteredPoint);
  };
  return flatMap(range(gap / 2, grid.width, gap), createJitteredColumn);
};

const mountain = (x, y, size) => {
  const [left, right, top, bottom] = [
    roundToTenth(x - size),
    roundToTenth(x + size),
    roundToTenth(y - size * 1.15),
    roundToTenth(y),
  ];
  return (
    `<path d="M${left} ${bottom}L${roundToTenth(x)} ${top}L${roundToTenth(x + size * 0.12)} ${bottom}Z" fill="${INK.peakLight}"/>` +
    `<path d="M${roundToTenth(x)} ${top}L${right} ${bottom}L${roundToTenth(x + size * 0.12)} ${bottom}Z" fill="${INK.peakShade}"/>` +
    `<path d="M${left} ${bottom}L${roundToTenth(x)} ${top}L${right} ${bottom}" fill="none" stroke="${INK.line}" stroke-width="1.1" stroke-linejoin="round"/>`
  );
};

const hill = (x, y) =>
  `<path d="M${roundToTenth(x - 7)} ${roundToTenth(y)}Q${roundToTenth(x)} ${roundToTenth(y - 8)} ${roundToTenth(x + 7)} ${roundToTenth(y)}" fill="none" stroke="${INK.hill}" stroke-width="1.1" stroke-linecap="round"/>`;

const tree = (x, y, size) =>
  `<path d="M${roundToTenth(x)} ${roundToTenth(y)}V${roundToTenth(y - size * 0.9)}" stroke="${INK.line}" stroke-width="0.9"/>` +
  `<circle cx="${roundToTenth(x)}" cy="${roundToTenth(y - size * 1.3)}" r="${roundToTenth(size * 0.75)}" fill="${INK.grove}" stroke="${INK.line}" stroke-width="0.7"/>`;

const swell = (x, y) =>
  `<path d="M${roundToTenth(x - 9)} ${roundToTenth(y)}q4.5 -4 9 0t9 0" fill="none" stroke="${INK.sea}" stroke-width="1" stroke-linecap="round" opacity="0.45"/>`;

const isMountainSpot = (spot) => spot.height > 0.46;
const drawMountainSpot = (spot) => ({
  y: spot.y,
  svg: mountain(spot.x, spot.y, 8 + Math.min(10, (spot.height - 0.46) * 30)),
});
const drawHillSpot = (spot) => ({ y: spot.y, svg: hill(spot.x, spot.y) });
const isWoodedSpot = (spot) => spot.height <= 0.3 && spot.woodiness > 0.14;
const drawSwell = ([x, y]) => swell(x, y);
const readMarkSvg = (mark) => mark.svg;

export const drawGlyphs = (grid, realms, seed) => {
  const nextRandom = makeRandom(seed + 21);
  const woods = fractalNoise(makeNoise(seed + 5), 3);
  const elevation = sampler(grid, grid.elevations);
  const relief = sampler(grid, grid.reliefs);
  const clear = clearOfRealms(realms);
  const isClearLand = ([x, y]) => elevation(x, y) > 0.04 && clear(x, y);
  const describeLandSpot = ([x, y]) => ({ x, y, height: relief(x, y), woodiness: woods(x / 140, y / 140) });

  const land = jittered(grid, 21, nextRandom).filter(isClearLand).map(describeLandSpot);
  const isHillSpot = (spot) => spot.height > 0.3 && spot.height <= 0.46 && nextRandom() < 0.4;
  const drawTreeCluster = (spot) => {
    const drawClusterTree = (index) => ({
      y: spot.y + (index - 1) * 3,
      svg: tree(spot.x + (index - 1) * 7, spot.y + (index % 2) * 4, 5 + nextRandom() * 2),
    });
    return range(3).map(drawClusterTree);
  };
  const marks = [
    ...land.filter(isMountainSpot).map(drawMountainSpot),
    ...land.filter(isHillSpot).map(drawHillSpot),
    ...land.filter(isWoodedSpot).flatMap(drawTreeCluster),
  ];
  const isOpenSeaPoint = ([x, y]) => elevation(x, y) < -0.26 && nextRandom() < 0.5;
  const sea = jittered(grid, 64, nextRandom).filter(isOpenSeaPoint).map(drawSwell);
  return { land: sortBy(marks, "y").map(readMarkSvg).join(""), sea: sea.join("") };
};
