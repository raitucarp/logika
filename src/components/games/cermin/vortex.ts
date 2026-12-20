import { flatMap, map, minBy, range, reduce } from "lodash-es";
import { bandsFor, type ScreenBox, type View } from "./frame";
import { toScreen, type ScreenPoint } from "./frame-points";
import { VORTEX_RADIUS, WALL_RIM } from "./hall";
import type { SceneHandles } from "./scene";
import type { Specification } from "./types";
import { grow, hits, measureBadgeBox, measureGroupBox, measureTextBox, measureTreeBox } from "./vortex-boxes";

interface IsClearPointInput {
  screenX: number;
  screenY: number;
}

/**
 * The mirror vortex is scenery: it hangs in the plane just behind the back
 * corner (so everything in the hall stands in front of it) and is moved and
 * sized for each layout to a spot of the canvas's free band that nothing
 * else uses: above the walls (or beside the hall), clear of the rule table,
 * the cabinets wherever they may stand, the fruits, lamp, stone, trees and
 * every word. It stays as near the back corner as it can, and hides when
 * no spot is left.
 */

const SQUARE_ROOT_OF_TWO = Math.SQRT2;
const SQUARE_ROOT_OF_SIX = Math.sqrt(6);
/** The plane x + z = DEPTH lies behind both back walls. */
const DEPTH = -1.44;
/** Sizes tried, largest first. */
const SCALES = [1, 0.85, 0.7, 0.55, 0.45];
/** Screen height of the hoops per unit of their radius (they face the viewer across the floor). */
const TILT = 2 / SQUARE_ROOT_OF_SIX;
/** Search step and air kept around the vortex (screen units). */
const STEP = 0.1;
const AIR = 0.12;
/** How far the vortex may sink behind the walls' rim (screen units), as it did at the back corner. */
const SINK = 0.45;

const mapAt = (at: ScreenPoint | undefined, scale: number) => (at ? { scale, at } : undefined);

type HomeBoxesFunction = () => ScreenBox[];

interface Accumulator {
  readonly scale: number;
  readonly at: ScreenPoint;
}

export function createVortex(specification: Specification, scene: SceneHandles, homeBoxes: HomeBoxesFunction) {
  const { hall, items, lamp, stone, spots, cabinets } = scene;
  const [columns, rows] = specification.size;
  const group = hall.vortex;
  const home = toScreen(group.position.clone());
  /** The walls' rim seen from the front: highest at the back corner, ending at the hall's left and right corners. */
  const rim = { left: -(rows + 0.86) / SQUARE_ROOT_OF_TWO, right: (columns + 0.86) / SQUARE_ROOT_OF_TWO };
  const rimAt = (screenX: number) =>
    (2 * WALL_RIM + 1.72 - SQUARE_ROOT_OF_TWO * Math.abs(screenX)) / SQUARE_ROOT_OF_SIX;
  /** Whether a box sits on the hall itself (below the rim) rather than above it or beside it. */
  const onHall = ({ screenX1, screenX0, screenY0 }: ScreenBox) =>
    screenX1 > rim.left && screenX0 < rim.right && screenY0 < rimAt(Math.max(screenX0, Math.min(screenX1, 0))) - SINK;

  /** Everything the vortex keeps clear of, besides the hall itself. */
  const obstacles = (table: ScreenBox) => [
    table,
    ...homeBoxes(),
    ...map([...items.values(), lamp, stone, ...spots], measureGroupBox),
    ...map(hall.trees, measureTreeBox),
    ...map(hall.texts, measureTextBox),
    ...map([...cabinets.values()], measureBadgeBox),
  ];

  /** Moves the vortex for a layout: `view` on a `w` × `h` canvas with the rule table at `table`. */
  const place = ({ halfHeight, mid, ppu }: View, table: ScreenBox, width: number, height: number) => {
    const { top, bottom } = bandsFor(width, height);
    const halfWidth = (halfHeight * width) / height;
    const band = {
      screenX0: mid.screenX - halfWidth,
      screenX1: mid.screenX + halfWidth,
      screenY0: mid.screenY - halfHeight + bottom / ppu,
      screenY1: mid.screenY + halfHeight - top / ppu,
    };
    const growObstacle = (obstacle: ScreenBox) => grow(obstacle, AIR);
    const blocked = map(obstacles(table), growObstacle);
    const spot = (scale: number) => {
      const radiusX = VORTEX_RADIUS * scale;
      const radiusY = VORTEX_RADIUS * TILT * scale;
      const xValues = range(band.screenX0 + radiusX + AIR, band.screenX1 - radiusX - AIR, STEP);
      const yValues = range(band.screenY0 + radiusY + AIR, band.screenY1 - radiusY - AIR, STEP);
      const listPointsInColumn = (xValue: number) => {
        const createCandidatePoint = (yValue: number) => ({ screenX: xValue, screenY: yValue });
        return map(yValues, createCandidatePoint);
      };
      const isClearPoint = ({ screenX, screenY }: IsClearPointInput) => {
        const candidateBox = {
          screenX0: screenX - radiusX,
          screenX1: screenX + radiusX,
          screenY0: screenY - radiusY,
          screenY1: screenY + radiusY,
        };
        const overlapsCandidate = (box: ScreenBox) => hits(candidateBox, box);
        return !onHall(candidateBox) && !blocked.some(overlapsCandidate);
      };
      const free = flatMap(xValues, listPointsInColumn).filter(isClearPoint);
      const readHypot = ({ screenX, screenY }: IsClearPointInput) =>
        Math.hypot(screenX - home.screenX, screenY - home.screenY);
      return minBy(free, readHypot);
    };
    const findFirstFit = (accumulator: Accumulator | undefined, scale: number) =>
      accumulator ?? mapAt(spot(scale), scale);
    const found = reduce(SCALES, findFirstFit, undefined);
    group.visible = !!found;
    if (!found) return;
    const { screenX, screenY } = found.at;
    group.position.set(
      (SQUARE_ROOT_OF_TWO * screenX + DEPTH) / 2,
      (SQUARE_ROOT_OF_SIX * screenY + DEPTH) / 2,
      (DEPTH - SQUARE_ROOT_OF_TWO * screenX) / 2
    );
    group.scale.setScalar(found.scale);
  };

  return { place };
}
