import React from "react";
import { flatMap, map } from "lodash-es";
import { DALUANG_COLORS } from "@/components/daluang/palette";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import { DioramaBlock } from "@/components/style-sheet/diorama/DioramaBlock";
import { ZincSheet, type ZincSheetProps } from "@/components/style-sheet/diorama/DioramaZinc";
import type { NamedBlock } from "./HarbourGround";

interface NamedSheet extends ZincSheetProps {
  readonly key: string;
}

/** Each warehouse was painted in its own year, as along any old harbour row. */
interface Warehouse {
  readonly x: number;
  readonly wall: DaluangTexture;
  readonly roof: DaluangTexture;
}

const WALL_LOOK = { roughness: 0.88, metalness: 0 };
/** The dark of an open doorway: deep shade, not black, so the ink lines around it still read. */
const DOORWAY_LOOK = { color: "#2a2620", roughness: 1, metalness: 0 };
/** A blank board over each door, pale as the page: the game writes the set each warehouse keeps on it. */
const SIGN_LOOK = { color: DALUANG_COLORS.paper, roughness: 0.95, metalness: 0 };
const SIGN_FRAME_LOOK = { color: "#5b3a22", roughness: 0.8, metalness: 0 };

export const WAREHOUSES: readonly Warehouse[] = [
  { x: -2.45, wall: "papan-cat-1", roof: "seng-bercat" },
  { x: 0, wall: "plester-2", roof: "seng-1" },
  { x: 2.45, wall: "papan-cat-2", roof: "seng-2" },
];
/** The row of warehouses on the shore, set back from the quay so cargo can wait in front of them. */
export const WAREHOUSE_ROW = { z: -2.05, width: 2.05, depth: 1.3, height: 1.25 } as const;
const FRONT = WAREHOUSE_ROW.z + WAREHOUSE_ROW.depth / 2;
/**
 * The roof slopes away to the back, behind a raised front wall: the false front of an old harbour godown, which keeps
 * the signboard clear of the eave and square to the quay.
 */
const ROOF_TILT = -0.22;
const PARAPET_HEIGHT = 0.55;
const SIGN_HEIGHT = WAREHOUSE_ROW.height + PARAPET_HEIGHT / 2 - 0.04;

const blocksOf = ({ x, wall }: Warehouse): NamedBlock[] => [
  {
    key: `wall-${x}`,
    size: [WAREHOUSE_ROW.width, WAREHOUSE_ROW.height, WAREHOUSE_ROW.depth],
    position: [x, WAREHOUSE_ROW.height / 2, WAREHOUSE_ROW.z],
    texture: wall,
    look: WALL_LOOK,
  },
  { key: `door-${x}`, size: [0.78, 0.92, 0.04], position: [x, 0.46, FRONT + 0.01], look: DOORWAY_LOOK },
  {
    key: `front-${x}`,
    size: [WAREHOUSE_ROW.width, PARAPET_HEIGHT, 0.1],
    position: [x, WAREHOUSE_ROW.height + PARAPET_HEIGHT / 2, FRONT - 0.05],
    texture: wall,
    look: WALL_LOOK,
  },
  { key: `frame-${x}`, size: [1.42, 0.44, 0.03], position: [x, SIGN_HEIGHT, FRONT + 0.015], look: SIGN_FRAME_LOOK },
  { key: `sign-${x}`, size: [1.32, 0.35, 0.03], position: [x, SIGN_HEIGHT, FRONT + 0.035], look: SIGN_LOOK },
];

const roofOf = ({ x, roof }: Warehouse): NamedSheet => ({
  key: `roof-${x}`,
  texture: roof,
  width: WAREHOUSE_ROW.width + 0.3,
  height: WAREHOUSE_ROW.depth + 0.4,
  position: [x, WAREHOUSE_ROW.height + 0.22, WAREHOUSE_ROW.z - 0.12],
  rotation: [-Math.PI / 2 + ROOF_TILT, 0, 0],
  sag: 0.05,
});

const renderBlock = ({ key, ...block }: NamedBlock) => <DioramaBlock key={key} {...block} />;
const renderSheet = ({ key, ...sheet }: NamedSheet) => <ZincSheet key={key} {...sheet} />;
const WALLS = map(flatMap(WAREHOUSES, blocksOf), renderBlock);
const ROOFS = map(map(WAREHOUSES, roofOf), renderSheet);

/** Where the sign of a warehouse hangs, for the labels the game lays over the scene. */
export const signPlaceOf = ({ x }: Warehouse): Place => [x, SIGN_HEIGHT, FRONT + 0.05];

/** A row of three godowns with zinc roofs and blank signboards over their open doors. */
export const HarbourWarehouses = () => (
  <>
    {WALLS}
    {ROOFS}
  </>
);
