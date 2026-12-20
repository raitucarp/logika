import { flatMap, map, memoize, range } from "lodash-es";
import { BEAM, toScreen } from "./layout";
import { point } from "./shapes";

const outlineLoom = (memberCount: number) => {
  const at = (x: number, y: number, z: number) => {
    const screenPoint = toScreen(x, y, z);
    return point(screenPoint.screenX, screenPoint.screenY);
  };
  const [low, high] = [-0.99, memberCount - 0.01];
  const createStep = (index: number) => low + ((high - low) * index) / 12;
  const steps = map(range(13), createStep);
  const createBedAtHeight = (y: number) => {
    const createBedPoints = (step: number) => [
      at(step, y, low),
      at(step, y, high),
      at(low, y, step),
      at(high, y, step),
    ];
    return flatMap(steps, createBedPoints);
  };
  const bed = flatMap([-0.44, -0.12], createBedAtHeight);
  const [mid, half] = [(memberCount - 1) / 2, (memberCount + 0.7) / 2];
  const toBeamOffset = (index: number) => mid - half + (2 * half * index) / 12;
  const along = map(range(13), toBeamOffset);
  const createBeam = (y: number) => {
    const createBeamPoints = (offset: number) => [at(BEAM + 0.25, y, offset), at(offset, y, BEAM + 0.25)];
    return flatMap(along, createBeamPoints);
  };
  const beams = flatMap([-0.07, 0.19], createBeam);
  const posts = [
    at(BEAM + 0.25, 0.21, -0.6),
    at(BEAM + 0.25, 0.21, memberCount - 0.4),
    at(memberCount - 0.4, 0.21, BEAM + 0.25),
  ];
  return [...bed, ...beams, ...posts];
};

/** Screen points outlining the loom bed, its beams and posts. */
export const loomOutline = memoize(outlineLoom);
