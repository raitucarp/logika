import React from "react";
import { Box } from "@react-three/drei";
import { constant, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { DaluangPaint, DaluangSurface } from "@/components/daluang/DaluangSurface";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { CASTS_AND_RECEIVES_SHADOW } from "@/components/daluang/shadows";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import { Good } from "@/components/game-kit/goods/Good";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import { isNumeral } from "../dermaga/rules";
import { GAME_CRATE } from "./crate-motion";

interface CrateBodyProps {
  readonly items: readonly string[];
}

interface Board {
  readonly size: [number, number, number];
  readonly place: Place;
}

const { carvedWood } = DALUANG_MATERIALS;
/** The same teak as the crates still aboard, so a crate coming ashore needs no new paint. */
const CRATE_TEXTURE: DaluangTexture = "jati-2";
const { width, height } = GAME_CRATE;
const WALL = 0.045;
const BOTTOM = -height / 2;
/** Packing straw, heaped high enough that the goods stand proud of the rim. */
const STRAW_TOP = BOTTOM + height * 0.72;
const STRAW_LOOK = { color: "#c7a45e", roughness: 1, metalness: 0 };
const STRAW: Board = {
  size: [width - WALL * 2, STRAW_TOP - BOTTOM, width - WALL * 2],
  place: [0, (STRAW_TOP + BOTTOM) / 2, 0],
};
const INSIDE = width - WALL * 2;
const BOARDS: readonly Board[] = [
  { size: [width, WALL, width], place: [0, BOTTOM + WALL / 2, 0] },
  { size: [width, height, WALL], place: [0, 0, (width - WALL) / 2] },
  { size: [width, height, WALL], place: [0, 0, -(width - WALL) / 2] },
  { size: [WALL, height, INSIDE], place: [(width - WALL) / 2, 0, 0] },
  { size: [WALL, height, INSIDE], place: [-(width - WALL) / 2, 0, 0] },
];
/** Goods may crowd a little over one another, as a heaped crate does, so each reads at a glance. */
const LARGEST_GOOD = 0.27;

/** Goods sit in rows of one, two or three, in the order the crate's list is written. */
const columnsFor = (count: number) =>
  match(count)
    .when(constant(count <= 1), constant(1))
    .when(constant(count <= 4), constant(2))
    .otherwise(constant(3));

interface Arrangement {
  readonly places: readonly Place[];
  readonly size: number;
}

function arrange(count: number): Arrangement {
  const columns = columnsFor(count);
  const rows = Math.ceil(count / columns);
  const cell = INSIDE / Math.max(columns, rows);
  const placeOf = (index: number): Place => {
    const row = Math.floor(index / columns);
    const inRow = row === rows - 1 ? count - row * columns : columns;
    return [((index % columns) - (inRow - 1) / 2) * cell, STRAW_TOP, (row - (rows - 1) / 2) * cell];
  };
  return { places: map(range(count), placeOf), size: Math.min(LARGEST_GOOD, cell * 1.12) };
}

/** A little turn for each good so a crate looks packed by hand; numbers keep facing the reader. */
const turnOf = (item: string, index: number) => (isNumeral(item) ? 0 : ((index % 3) - 1) * 0.45);

const renderBoard = ({ size, place }: Board, index: number) => (
  <Box key={index} args={size} position={place} {...CASTS_AND_RECEIVES_SHADOW}>
    <DaluangSurface look={carvedWood} texture={CRATE_TEXTURE} />
  </Box>
);
const BOARD_PIECES = map(BOARDS, renderBoard);

/**
 * An open teak crate, its goods sitting on straw where the player can see them: their order as written, and every
 * repeat as another copy. Reading a crate is looking into it.
 */
export const CrateBody = ({ items }: CrateBodyProps) => {
  const { places, size } = arrange(items.length);
  const renderGood = (item: string, index: number) => {
    const turn = turnOf(item, index);
    return <Good key={index} item={item} place={places[index]} size={size} turn={turn} />;
  };
  const goods = map(items, renderGood);
  return (
    <>
      {BOARD_PIECES}
      <Box args={STRAW.size} position={STRAW.place}>
        <DaluangPaint look={STRAW_LOOK} />
      </Box>
      {goods}
    </>
  );
};
