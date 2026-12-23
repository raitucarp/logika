import React, { useMemo } from "react";
import { Cylinder } from "@react-three/drei";
import { flatMap, map, range } from "lodash-es";
import { DaluangPaint, DaluangSurface } from "@/components/daluang/DaluangSurface";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { CASTS_AND_RECEIVES_SHADOW } from "@/components/daluang/shadows";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import { DioramaBlock, type Place } from "@/components/style-sheet/diorama/DioramaBlock";
import type { NamedBlock } from "./HarbourGround";
import { BELT_LINE, DIORAMA_LAYOUT, PIER_HEIGHTS, spanMiddle, spanWidth, type HarbourLayout } from "./harbour-layout";

type CylinderArguments = [number, number, number, number];

const { carvedWood, bronze } = DALUANG_MATERIALS;
const PILE_TEXTURE: DaluangTexture = "jati-1";
/** Dull bronze rollers worn bright only where the crates run, between two teak side boards. */
const ROLLER_LOOK = { color: "#8a6a44", roughness: 0.55, metalness: 0.5 };

/** The pier runs along x in front of the warehouses, from the boat at the left to the far end at the right. */
export const PIER = { ...DIORAMA_LAYOUT.pier, ...PIER_HEIGHTS } as const;
/** The belt the crates ride on, down the middle of the pier. */
export const BELT = BELT_LINE;

const PILE_ARGUMENTS: CylinderArguments = [0.075, 0.085, 0.95, 10];
/** Two rows of piles: under the middle of the deck and under its front beam. */
const PILE_ACROSS = [0.45, PIER.front - 0.1];
const ROLLER_ARGUMENTS: CylinderArguments = [0.04, 0.04, BELT.width - 0.04, 10];
const ROLLER_TURN: Place = [Math.PI / 2, 0, 0];
const BOLLARD_ARGUMENTS: CylinderArguments = [0.08, 0.1, 0.26, 14];

interface PierParts {
  readonly blocks: readonly NamedBlock[];
  readonly piles: readonly Place[];
  readonly rollers: readonly Place[];
  readonly bollards: readonly Place[];
}

/** Worn planks over two beams, a little proud of the quay; piles, rollers and bollards along its length. */
function pierPartsOf({ pier }: HarbourLayout): PierParts {
  const length = spanWidth(pier);
  const middle = spanMiddle(pier);
  const depth = PIER.front - PIER.back;
  const boardOf = (key: string, z: number): NamedBlock => ({
    key,
    size: [length - 0.3, 0.12, 0.06],
    position: [middle, BELT.top - 0.01, z],
    texture: PILE_TEXTURE,
    look: carvedWood,
  });
  const blocks: NamedBlock[] = [
    {
      key: "deck",
      size: [length, 0.1, depth],
      position: [middle, PIER.top - 0.05, (PIER.back + PIER.front) / 2],
      texture: "papan-kayu-aus",
      look: carvedWood,
    },
    {
      key: "beam-front",
      size: [length, 0.14, 0.14],
      position: [middle, -0.05, PIER.front - 0.1],
      texture: PILE_TEXTURE,
      look: carvedWood,
    },
    boardOf("board-back", BELT.z - BELT.width / 2),
    boardOf("board-front", BELT.z + BELT.width / 2),
  ];
  const pilesAt = (x: number): Place[] => {
    const pileAt = (z: number): Place => [x, -0.36, z];
    return map(PILE_ACROSS, pileAt);
  };
  /** Rollers lie across the belt, close enough that a crate always rests on three. */
  const rollerAt = (x: number): Place => [x, BELT.top - 0.02, BELT.z];
  const bollardY = PIER.top + 0.13;
  const bollardZ = PIER.front - 0.15;
  /** Bronze bollards along the front edge, where the boats tie up; the middle one holds the boat's line. */
  const bollards: Place[] = [
    [pier.left + 0.25, bollardY, bollardZ],
    [pier.left + 3.3, bollardY, bollardZ],
    [pier.right - 0.3, bollardY, bollardZ],
  ];
  return {
    blocks,
    piles: flatMap(range(pier.left + 0.2, pier.right, 1.2), pilesAt),
    rollers: map(range(pier.left + 0.3, pier.right - 0.15, 0.2), rollerAt),
    bollards,
  };
}

interface PlacedProps {
  readonly place: Place;
}

const Pile = ({ place }: PlacedProps) => (
  <Cylinder args={PILE_ARGUMENTS} position={place} {...CASTS_AND_RECEIVES_SHADOW}>
    <DaluangSurface look={carvedWood} texture={PILE_TEXTURE} />
  </Cylinder>
);
const Roller = ({ place }: PlacedProps) => (
  <Cylinder args={ROLLER_ARGUMENTS} position={place} rotation={ROLLER_TURN} {...CASTS_AND_RECEIVES_SHADOW}>
    <DaluangPaint look={ROLLER_LOOK} />
  </Cylinder>
);
const Bollard = ({ place }: PlacedProps) => (
  <Cylinder args={BOLLARD_ARGUMENTS} position={place} {...CASTS_AND_RECEIVES_SHADOW}>
    <DaluangPaint look={bronze} />
  </Cylinder>
);

const renderBlock = ({ key, ...block }: NamedBlock) => <DioramaBlock key={key} {...block} />;
const renderPile = (place: Place, index: number) => <Pile key={index} place={place} />;
const renderRoller = (place: Place, index: number) => <Roller key={index} place={place} />;
const renderBollard = (place: Place, index: number) => <Bollard key={index} place={place} />;

interface HarbourPierProps {
  readonly layout?: HarbourLayout;
}

/** The pier on its teak piles, the roller belt down its middle, and the bollards on its edge. */
export const HarbourPier = ({ layout = DIORAMA_LAYOUT }: HarbourPierProps) => {
  const parts = useMemo(() => pierPartsOf(layout), [layout]);
  const deck = map(parts.blocks, renderBlock);
  const piles = map(parts.piles, renderPile);
  const rollers = map(parts.rollers, renderRoller);
  const bollards = map(parts.bollards, renderBollard);
  return (
    <>
      {deck}
      {piles}
      {rollers}
      {bollards}
    </>
  );
};
