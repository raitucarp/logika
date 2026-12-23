import React from "react";
import { Box } from "@react-three/drei";
import { map } from "lodash-es";
import { DaluangSurface } from "@/components/daluang/DaluangSurface";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { CASTS_AND_RECEIVES_SHADOW } from "@/components/daluang/shadows";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import { Good } from "@/components/game-kit/goods/Good";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import { WAREHOUSE_FRONT, type Warehouse } from "./harbour-layout";
import type { HarbourWarehouse } from "./play/harbour-types";

interface WarehouseShelfProps {
  readonly warehouse: Warehouse;
  readonly stock: HarbourWarehouse;
}

const { carvedWood } = DALUANG_MATERIALS;
const SHELF_TEXTURE: DaluangTexture = "jati-1";
/** Between the top of the doorway and the bottom of the sign. */
const SHELF_HEIGHT = 0.96;
const SHELF_DEPTH = 0.2;
const SHELF_THICKNESS = 0.045;
const SHELF_SHARE = 0.74;
const LARGEST_GOOD = 0.3;

/**
 * A teak shelf over the door showing one of each good the warehouse keeps, so its set is there to see beside its
 * sign. A sign that states a property gets no shelf: finding its members is the puzzle. The empty set's shelf is
 * bare.
 */
export const WarehouseShelf = ({ warehouse: { x, width }, stock: { specification, set } }: WarehouseShelfProps) => {
  if (specification.where) return null;
  const length = width * SHELF_SHARE;
  const board: [number, number, number] = [length, SHELF_THICKNESS, SHELF_DEPTH];
  const boardPlace: Place = [x, SHELF_HEIGHT, WAREHOUSE_FRONT + SHELF_DEPTH / 2];
  const step = length / Math.max(set.length, 1);
  const size = Math.min(LARGEST_GOOD, step * 0.9);
  const renderGood = (item: string, index: number) => {
    const place: Place = [
      x - length / 2 + step * (index + 0.5),
      SHELF_HEIGHT + SHELF_THICKNESS / 2,
      WAREHOUSE_FRONT + SHELF_DEPTH / 2,
    ];
    return <Good key={item} item={item} place={place} size={size} />;
  };
  const goods = map(set, renderGood);
  return (
    <>
      <Box args={board} position={boardPlace} {...CASTS_AND_RECEIVES_SHADOW}>
        <DaluangSurface look={carvedWood} texture={SHELF_TEXTURE} />
      </Box>
      {goods}
    </>
  );
};
