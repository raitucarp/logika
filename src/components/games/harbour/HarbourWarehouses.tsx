import React, { useMemo } from "react";
import { flatMap, map, startsWith } from "lodash-es";
import { DALUANG_COLORS } from "@/components/daluang/palette";
import { useStyleTrial } from "@/components/daluang/style-trial";
import { DioramaBlock } from "@/components/style-sheet/diorama/DioramaBlock";
import { ZincSheet, type ZincSheetProps } from "@/components/style-sheet/diorama/DioramaZinc";
import type { NamedBlock } from "./HarbourGround";
import {
  DIORAMA_LAYOUT,
  PARAPET,
  WAREHOUSE_FRONT,
  WAREHOUSE_ROW,
  type HarbourLayout,
  type Warehouse,
} from "./harbour-layout";

interface NamedSheet extends ZincSheetProps {
  readonly key: string;
}

interface HarbourWarehousesProps {
  readonly layout?: HarbourLayout;
}

const WALL_LOOK = { roughness: 0.88, metalness: 0 };
/** Lime plaster is washed a warm cream oker, so it never reads as a grey that turns pink beside the oker walls. */
const PLASTER_TINT = "#fbeed2";
/** Fondasi only: the old look and the game keep the plaster as it was. */
const wallTintOf = (wall: Warehouse["wall"], hasFoundation: boolean) =>
  hasFoundation && startsWith(wall, "plester") ? PLASTER_TINT : undefined;
/** The dark of an open doorway: deep shade, not black, so the ink lines around it still read. */
const DOORWAY_LOOK = { color: "#2a2620", roughness: 1, metalness: 0 };
/** A blank board over each door, pale as the page: the game writes the set each warehouse keeps on it. */
const SIGN_LOOK = { color: DALUANG_COLORS.paper, roughness: 0.95, metalness: 0 };
const SIGN_FRAME_LOOK = { color: "#5b3a22", roughness: 0.8, metalness: 0 };
/**
 * The roof slopes away to the back, behind a raised front wall: the false front of an old harbour godown, which keeps
 * the signboard clear of the eave and square to the quay.
 */
const ROOF_TILT = -0.22;

/** The signboard and its frame take the same share of a narrower warehouse's front. */
const blocksFor = (hasFoundation: boolean) =>
  function blocksOf({ x, wall, width }: Warehouse): NamedBlock[] {
    const share = width / DIORAMA_LAYOUT.warehouses[0].width;
    const tint = wallTintOf(wall, hasFoundation);
    return [
      {
        key: `wall-${x}`,
        size: [width, WAREHOUSE_ROW.height, WAREHOUSE_ROW.depth],
        position: [x, WAREHOUSE_ROW.height / 2, WAREHOUSE_ROW.z],
        texture: wall,
        tint,
        look: WALL_LOOK,
      },
      { key: `door-${x}`, size: [0.78, 0.92, 0.04], position: [x, 0.46, WAREHOUSE_FRONT + 0.01], look: DOORWAY_LOOK },
      {
        key: `front-${x}`,
        size: [width, PARAPET.height, 0.1],
        position: [x, WAREHOUSE_ROW.height + PARAPET.height / 2, WAREHOUSE_FRONT - 0.05],
        texture: wall,
        tint,
        look: WALL_LOOK,
      },
      {
        key: `frame-${x}`,
        size: [1.42 * share, 0.44, 0.03],
        position: [x, PARAPET.signHeight, WAREHOUSE_FRONT + 0.015],
        look: SIGN_FRAME_LOOK,
      },
      {
        key: `sign-${x}`,
        size: [1.32 * share, 0.35, 0.03],
        position: [x, PARAPET.signHeight, WAREHOUSE_FRONT + 0.035],
        look: SIGN_LOOK,
      },
    ];
  };

const roofOf = ({ x, roof, width }: Warehouse): NamedSheet => ({
  key: `roof-${x}`,
  texture: roof,
  width: width + 0.3,
  height: WAREHOUSE_ROW.depth + 0.4,
  position: [x, WAREHOUSE_ROW.height + 0.22, WAREHOUSE_ROW.z - 0.12],
  rotation: [-Math.PI / 2 + ROOF_TILT, 0, 0],
  sag: 0.05,
});

const renderBlock = ({ key, ...block }: NamedBlock) => <DioramaBlock key={key} {...block} />;
const renderSheet = ({ key, ...sheet }: NamedSheet) => <ZincSheet key={key} {...sheet} />;

/** A row of godowns with zinc roofs and blank signboards over their open doors. */
export const HarbourWarehouses = ({ layout = DIORAMA_LAYOUT }: HarbourWarehousesProps) => {
  const { warehouses } = layout;
  const { hasFoundation } = useStyleTrial();
  const walls = useMemo(
    () => map(flatMap(warehouses, blocksFor(hasFoundation)), renderBlock),
    [warehouses, hasFoundation]
  );
  const roofs = useMemo(() => map(map(warehouses, roofOf), renderSheet), [warehouses]);
  return (
    <>
      {walls}
      {roofs}
    </>
  );
};
