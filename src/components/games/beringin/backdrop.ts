import { find, flatMap, map, max, min, range, reduce, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import { viewOf } from "./frame";
import { bandsOf, type ScreenBox, type Shape } from "./look";
import { screenX, size, type Rectangle } from "./tall-screen";
import { meets } from "./tall-tree";

type Kind = "house" | "tree";

interface Spot {
  kind: "house" | "tree";
  x: number;
  z: number;
  rank: number;
}

/**
 * Where the backdrop stands: two rumah bolon and two trees on the grass
 * behind the banyan. Each one stands whole in the part of the yard that every
 * canvas of the shape shows between the HUD and the buttons, clear of every
 * name, bud, tray and the papan; one that finds no such spot is left out
 * rather than shown cut by the canvas edge or under the HUD.
 */

export type Prop = { readonly kind: "house" | "tree"; readonly x: number; readonly z: number };

/** Roof ridge of a rumah bolon, and the height of a backdrop tree. */
export const HOUSE_TOP = 1.92;
export const TREE_HEIGHT = 1.15;
const DEPTHS = [-1, -0.7, -1.3];

/** Screen rect of a prop standing at (x, z). */
const rectangleOf = (prop: Prop): Rectangle => {
  const whenHouse = () => ({
    x0: prop.x - 0.75,
    x1: prop.x + 0.75,
    y0: -size * (prop.z + 0.35),
    y1: screenX * HOUSE_TOP - size * (prop.z - 0.35),
    hasText: true,
    what: "house",
  });
  const otherwiseTreeRectangle = () => ({
    x0: prop.x - 0.42,
    x1: prop.x + 0.42,
    y0: -size * (prop.z + 0.42),
    y1: screenX * TREE_HEIGHT - size * (prop.z - 0.42),
    hasText: true,
    what: "tree",
  });
  return match(prop.kind).with("house", whenHouse).otherwise(otherwiseTreeRectangle);
};

/** Canvases (CSS px) each shape is shown on, from the narrowest to the widest. */
const CANVASES: Record<Shape, [number, number][]> = {
  phone: [
    [341, 427],
    [341, 512],
    [375, 812],
    [430, 932],
  ],
  tablet: [
    [600, 900],
    [709, 887],
    [820, 1000],
    [834, 1112],
  ],
  wide: [
    [880, 790],
    [960, 600],
    [1218, 685],
    [1920, 1080],
  ],
};

/** Screen area every canvas of the shape shows between the HUD band and the button band. */
export function seenBy(box: ScreenBox, shape: Shape): ScreenBox {
  const { screenX0, screenX1, screenY0, screenY1 } = box;
  const createArea = ([width, height]: [number, number]) => {
    const view = viewOf(box, width, height);
    const [centerX, centerY] = [(screenX0 + screenX1) / 2, (screenY0 + screenY1) / 2 + view.lift];
    const { top, bottom } = bandsOf(width, height);
    return {
      screenX0: centerX - view.real * (width / height),
      screenX1: centerX + view.real * (width / height),
      screenY0: centerY - view.real * (1 - 2 * bottom),
      screenY1: centerY + view.real * (1 - 2 * top),
    };
  };
  const areas = map(CANVASES[shape], createArea);
  return {
    screenX0: max(map(areas, "screenX0")) ?? screenX0,
    screenX1: min(map(areas, "screenX1")) ?? screenX1,
    screenY0: max(map(areas, "screenY0")) ?? screenY0,
    screenY1: min(map(areas, "screenY1")) ?? screenY1,
  };
}

const inside = ({ x0, x1, y0, y1 }: Rectangle, { screenX0, screenX1, screenY0, screenY1 }: ScreenBox) =>
  x0 >= screenX0 && x1 <= screenX1 && y0 >= screenY0 && y1 <= screenY1;

/** Backdrop props standing whole inside `box` (the area every canvas shows) and clear of `rects`. */
export function backdropOf(rectangles: Rectangle[], box: ScreenBox): Prop[] {
  const { screenX0, screenX1 } = box;
  const xValues = range(screenX0 + 0.75, screenX1 - 0.74, 0.25);
  // Houses look for room from the left, trees from the right.
  const spots = (kind: Prop["kind"]) => {
    const createSpot = (z: number, index: number) => {
      const createPropSpot = (x: number) => ({ kind, x, z, rank: index * 0.01 + (kind === "house" ? x : -x) });
      return map(xValues, createPropSpot);
    };
    return sortBy(flatMap(DEPTHS, createSpot), "rank");
  };
  const placeBackdropProp = (placed: Prop[], kind: Kind) => {
    const checkTextOrNotBud = ({ hasText, what }: Rectangle) => hasText || what !== "bud";
    // Buds and twigs stand in front of the backdrop; names, chips, the tray and the papan must stay clear of it.
    const taken = [...rectangles.filter(checkTextOrNotBud), ...map(placed, rectangleOf)];
    const isClearSpot = (spot: Spot) => {
      const overlapsSpot = (rectangle: Rectangle) => meets(rectangle, rectangleOf(spot), 0.06);
      return inside(rectangleOf(spot), box) && !taken.some(overlapsSpot);
    };
    const spot = find(spots(kind), isClearSpot);
    return spot ? [...placed, { kind, x: spot.x, z: spot.z }] : placed;
  };
  return reduce(["house", "house", "tree", "tree"] as const, placeBackdropProp, []);
}
