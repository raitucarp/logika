import { map, range } from "lodash-es";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";

/** Each warehouse was painted in its own year, as along any old harbour row. */
export interface Warehouse {
  readonly x: number;
  readonly width: number;
  readonly wall: DaluangTexture;
  readonly roof: DaluangTexture;
}

export interface Span {
  readonly left: number;
  readonly right: number;
}

/**
 * Where everything of the harbour stands for a row of some number of warehouses, in metres. Three warehouses give the
 * approved diorama exactly; more stand a little narrower and the pier, belt and shore grow with the row.
 */
export interface HarbourLayout {
  readonly warehouses: readonly Warehouse[];
  readonly pier: Span;
  /** The roller belt, from where crates come on beside the boat to where they fall off. */
  readonly belt: Span;
  readonly ground: Span;
  /** How far the boat and its mooring line move right of where they lie in the three-warehouse diorama. */
  readonly shift: number;
}

const PAINT: readonly Pick<Warehouse, "wall" | "roof">[] = [
  { wall: "papan-cat-1", roof: "seng-bercat" },
  { wall: "plester-2", roof: "seng-1" },
  { wall: "papan-cat-2", roof: "seng-2" },
];
const FULL_WIDTH = 2.05;
const NARROW_WIDTH = 1.75;
const WAREHOUSE_GAP = 0.4;
/** The diorama's own pier, which a shorter row never shrinks below. */
const DIORAMA_PIER: Span = { left: -2.7, right: 3.5 };

export const WAREHOUSE_COUNT = 3;
export const PIER_HEIGHTS = { back: -0.5, front: 1.6, top: 0.12 } as const;
export const BELT_LINE = { z: 0.85, top: PIER_HEIGHTS.top + 0.1, width: 0.62 } as const;
/** Every warehouse stands on the shore, set back from the quay so cargo can wait in front of it. */
export const WAREHOUSE_ROW = { z: -2.05, depth: 1.3, height: 1.25 } as const;

export function harbourLayoutFor(count: number): HarbourLayout {
  const width = count <= WAREHOUSE_COUNT ? FULL_WIDTH : NARROW_WIDTH;
  const spacing = width + WAREHOUSE_GAP;
  const toWarehouse = (index: number): Warehouse => ({
    x: (index - (count - 1) / 2) * spacing,
    width,
    ...PAINT[index % PAINT.length],
  });
  const warehouses = map(range(count), toWarehouse);
  const lastX = ((count - 1) / 2) * spacing;
  const pier = { left: Math.min(DIORAMA_PIER.left, -lastX - 0.25), right: Math.max(DIORAMA_PIER.right, lastX + 1.05) };
  return {
    warehouses,
    pier,
    belt: { left: pier.left + 0.3, right: pier.right - 0.15 },
    ground: { left: pier.left - 1.3, right: pier.right + 0.5 },
    shift: pier.left - DIORAMA_PIER.left,
  };
}

export const DIORAMA_LAYOUT = harbourLayoutFor(WAREHOUSE_COUNT);

export const spanWidth = ({ left, right }: Span) => right - left;
export const spanMiddle = ({ left, right }: Span) => (left + right) / 2;

/** The front of the warehouses, where their doors and signboards are. */
export const WAREHOUSE_FRONT = WAREHOUSE_ROW.z + WAREHOUSE_ROW.depth / 2;
const PARAPET_HEIGHT = 0.55;
export const PARAPET = { height: PARAPET_HEIGHT, signHeight: WAREHOUSE_ROW.height + PARAPET_HEIGHT / 2 - 0.04 };

/** Where the sign of a warehouse hangs, for the labels the game lays over the scene. */
export const signPlaceOf = ({ x }: Warehouse): Place => [x, PARAPET.signHeight, WAREHOUSE_FRONT + 0.05];

/** The middle of a warehouse's doorway, where delivered crates fly in. */
export const doorPlaceOf = ({ x }: Warehouse): Place => [x, 0.4, WAREHOUSE_FRONT];
