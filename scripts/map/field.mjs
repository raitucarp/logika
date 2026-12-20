/** The world as sampled fields: elevation (land above 0), relief for hills, and which realm owns each spot. */
import { flatMap, groupBy, maxBy, minBy, range } from "lodash-es";
import { fractalNoise, makeNoise, makeRandom, ridged, smoothstep } from "./noise.mjs";
import { labelComponents } from "./field-helpers.mjs";

const gauss = (deltaX, deltaY, radius) => Math.exp(-(deltaX * deltaX + deltaY * deltaY) / (radius * radius));

/** Land blobs: one per realm, a scatter of islets for an archipelago. */
const makeBlobs = (realms, nextRandom) => {
  const createRealmBlobs = (realm) => {
    const createIsletBlob = (index) => {
      const angle = (index / 7) * Math.PI * 2 + nextRandom() * 0.7;
      const distance = index === 0 ? 0 : realm.r * (1.2 + nextRandom() * 1.1);
      return {
        x: realm.x + Math.cos(angle) * distance * 1.3,
        y: realm.y + Math.sin(angle) * distance * 0.62,
        r: realm.r * (index === 0 ? 0.95 : 0.42 + nextRandom() * 0.38),
      };
    };
    return realm.kind === "archipelago"
      ? range(7).map(createIsletBlob)
      : [{ x: realm.x, y: realm.y, r: realm.r * (realm.kind === "island" ? 0.95 : 1) }];
  };
  return flatMap(realms, createRealmBlobs);
};

/** Gaussian ridge along a segment: the land bridge that joins two neighbouring realms. */
const capsule = (x, y, first, second) => {
  const [deltaX, deltaY] = [second.x - first.x, second.y - first.y];
  const progress = Math.min(
    1,
    Math.max(0, ((x - first.x) * deltaX + (y - first.y) * deltaY) / (deltaX * deltaX + deltaY * deltaY))
  );
  return gauss(
    x - (first.x + progress * deltaX),
    y - (first.y + progress * deltaY),
    Math.min(first.r, second.r) * 0.62
  );
};

const pairRealmWithId = (realm) => [realm.id, realm];
const hasFirstAndSecond = ([first, second]) => first && second;
const readRealmId = (realm) => realm.id;

export const makeWorld = ({ width, height, seed, realms, joins = [] }, step) => {
  const shape = fractalNoise(makeNoise(seed), 5);
  const crest = ridged(makeNoise(seed + 1), 4);
  const warpX = fractalNoise(makeNoise(seed + 2), 3);
  const warpY = fractalNoise(makeNoise(seed + 3), 3);
  const coastX = fractalNoise(makeNoise(seed + 6), 4);
  const coastY = fractalNoise(makeNoise(seed + 7), 4);
  const blobs = makeBlobs(realms, makeRandom(seed + 9));
  const byId = Object.fromEntries(realms.map(pairRealmWithId));
  const createBridge = ([first, second]) => [byId[first], byId[second]];
  const bridges = joins.map(createBridge).filter(hasFirstAndSecond);

  // Coordinates are warped before the blobs are measured, so coasts wander into bays and headlands.
  const elevation = (x, y) => {
    const [warpedX, warpedY] = [
      x + 85 * coastX(x / 320, y / 320) + 34 * coastX(x / 105 + 13, y / 105 - 5),
      y + 85 * coastY(x / 320, y / 320) + 34 * coastY(x / 105 - 7, y / 105 + 11),
    ];
    const measureBlobInfluence = (blob) => gauss(warpedX - blob.x, warpedY - blob.y, blob.r);
    const measureBridgeInfluence = ([first, second]) => capsule(warpedX, warpedY, first, second) * 0.92;
    const base = Math.max(...blobs.map(measureBlobInfluence), ...bridges.map(measureBridgeInfluence));
    const margin = Math.min(x, width - x, y, height - y);
    const edge = (1 - smoothstep(0, 120, margin)) * 0.9;
    const fine = 0.12 * shape(x / 70 + 9, y / 70 + 4) + 0.05 * shape(x / 28 - 3, y / 28 + 7);
    return base + 0.36 * shape(x / 300, y / 300) + fine - 0.47 - edge;
  };
  // Relief follows ridged noise, so highlands rise as chains rather than rings.
  const relief = (x, y, landHeight) => {
    const measureRealmLift = (realm) => realm.lift * gauss(x - realm.x, y - realm.y, realm.r * 1.05);
    const lift = Math.max(...realms.map(measureRealmLift));
    const ridge = crest(x / 150, y / 150);
    return (
      0.3 * Math.max(landHeight, 0) +
      lift * (0.2 + 1.1 * ridge ** 2) +
      0.16 * crest(x / 85, y / 85) * smoothstep(0, 0.2, landHeight)
    );
  };

  const columnCount = Math.floor(width / step) + 1;
  const rowCount = Math.floor(height / step) + 1;
  const cellCount = columnCount * rowCount;
  const createXValue = (_, index) => (index % columnCount) * step;
  const xValues = Float32Array.from({ length: cellCount }, createXValue);
  const createYValue = (_, index) => Math.floor(index / columnCount) * step;
  const yValues = Float32Array.from({ length: cellCount }, createYValue);
  const createElevation = (_, index) => elevation(xValues[index], yValues[index]);
  const elevations = Float32Array.from({ length: cellCount }, createElevation);
  const createRelief = (_, index) => relief(xValues[index], yValues[index], elevations[index]);
  const reliefs = Float32Array.from({ length: cellCount }, createRelief);
  const createWarpedXValue = (_, index) => xValues[index] + 55 * warpX(xValues[index] / 230, yValues[index] / 230);
  const warpedXValues = Float32Array.from({ length: cellCount }, createWarpedXValue);
  const createWarpedYValue = (_, index) => yValues[index] + 55 * warpY(xValues[index] / 230, yValues[index] / 230);
  const warpedYValues = Float32Array.from({ length: cellCount }, createWarpedYValue);

  const component = labelComponents(elevations, columnCount, rowCount);
  const cellOf = (x, y) => Math.round(y / step) * columnCount + Math.round(x / step);
  const readRealmComponent = (realm) => component[cellOf(realm.x, realm.y)];
  const byComponent = groupBy(realms, readRealmComponent);
  const nearestTo = (cellIndex) => {
    const measureSquaredDistance = (realm) => (realm.x - xValues[cellIndex]) ** 2 + (realm.y - yValues[cellIndex]) ** 2;
    return minBy(realms, measureSquaredDistance);
  };
  const recordFirstCell = (accumulator, cellIndex) =>
    component[cellIndex] >= 0 && accumulator[component[cellIndex]] === undefined
      ? { ...accumulator, [component[cellIndex]]: cellIndex }
      : accumulator;
  const firstCell = range(cellCount).reduce(recordFirstCell, {});
  const candidates = (componentId) => byComponent[componentId] ?? [nearestTo(firstCell[componentId])];

  const provinceField = (id) => {
    const measureProvinceField = (_, index) => {
      if (elevations[index] <= 0) return elevations[index] * 4;
      const candidateRealms = candidates(component[index]);
      const isRequestedRealm = (realm) => realm.id === id;
      if (!candidateRealms.some(isRequestedRealm)) return -1;
      if (candidateRealms.length === 1) return elevations[index] * 4;
      const distance = (realm) => Math.hypot(warpedXValues[index] - realm.x, warpedYValues[index] - realm.y);
      const own = distance(candidateRealms.find(isRequestedRealm));
      const isNotId = (realm) => realm.id !== id;
      const rival = minBy(candidateRealms.filter(isNotId), distance);
      return Math.min(elevations[index] * 4, (distance(rival) - own) / 30);
    };
    return Float32Array.from({ length: cellCount }, measureProvinceField);
  };
  const isRealmUnderwater = (realm) => elevations[cellOf(realm.x, realm.y)] <= 0;

  const strays = realms.filter(isRealmUnderwater).map(readRealmId);
  const readReliefHeight = (index) => reliefs[index];
  const peak = maxBy(range(cellCount), readReliefHeight);
  return {
    width,
    height,
    step,
    columnCount,
    rowCount,
    cellCount,
    elevations,
    reliefs,
    provinceField,
    strays,
    peakHeight: reliefs[peak],
  };
};
