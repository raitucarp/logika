import React from "react";
import { Cylinder } from "@react-three/drei";
import { flatMap, map, range } from "lodash-es";
import { DaluangPaint, DaluangSurface } from "@/components/daluang/DaluangSurface";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { CASTS_AND_RECEIVES_SHADOW } from "@/components/daluang/shadows";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import { DioramaBlock, type Place } from "@/components/style-sheet/diorama/DioramaBlock";
import type { NamedBlock } from "./HarbourGround";

type CylinderArguments = [number, number, number, number];

const { carvedWood, bronze } = DALUANG_MATERIALS;
const PILE_TEXTURE: DaluangTexture = "jati-1";
/** Dull bronze rollers worn bright only where the crates run, between two teak side boards. */
const ROLLER_LOOK = { color: "#8a6a44", roughness: 0.55, metalness: 0.5 };

/** The pier runs along x in front of the warehouses, from the boat at the left to the far end at the right. */
export const PIER = { left: -2.7, right: 3.5, back: -0.5, front: 1.6, top: 0.12 } as const;
/** The belt the crates ride on, down the middle of the pier. */
export const BELT = { z: 0.85, top: PIER.top + 0.1, width: 0.62 } as const;

const PIER_LENGTH = PIER.right - PIER.left;
const PIER_MIDDLE = (PIER.left + PIER.right) / 2;
const PIER_DEPTH = PIER.front - PIER.back;

/** Worn planks over two beams, a little proud of the quay. */
const PIER_BLOCKS: readonly NamedBlock[] = [
  {
    key: "deck",
    size: [PIER_LENGTH, 0.1, PIER_DEPTH],
    position: [PIER_MIDDLE, PIER.top - 0.05, (PIER.back + PIER.front) / 2],
    texture: "papan-kayu-aus",
    look: carvedWood,
  },
  {
    key: "beam-front",
    size: [PIER_LENGTH, 0.14, 0.14],
    position: [PIER_MIDDLE, -0.05, PIER.front - 0.1],
    texture: PILE_TEXTURE,
    look: carvedWood,
  },
  {
    key: "board-back",
    size: [PIER_LENGTH - 0.3, 0.12, 0.06],
    position: [PIER_MIDDLE, BELT.top - 0.01, BELT.z - BELT.width / 2],
    texture: PILE_TEXTURE,
    look: carvedWood,
  },
  {
    key: "board-front",
    size: [PIER_LENGTH - 0.3, 0.12, 0.06],
    position: [PIER_MIDDLE, BELT.top - 0.01, BELT.z + BELT.width / 2],
    texture: PILE_TEXTURE,
    look: carvedWood,
  },
];

const PILE_ARGUMENTS: CylinderArguments = [0.075, 0.085, 0.95, 10];
const PILE_ALONG = range(PIER.left + 0.2, PIER.right, 1.2);
/** Two rows of piles: under the middle of the deck and under its front beam. */
const PILE_ACROSS = [0.45, PIER.front - 0.1];
const pilesAt = (x: number): Place[] => {
  const pileAt = (z: number): Place => [x, -0.36, z];
  return map(PILE_ACROSS, pileAt);
};
const PILE_PLACES = flatMap(PILE_ALONG, pilesAt);

/** Rollers lie across the belt, close enough that a crate always rests on three. */
const ROLLER_ARGUMENTS: CylinderArguments = [0.04, 0.04, BELT.width - 0.04, 10];
const ROLLER_TURN: Place = [Math.PI / 2, 0, 0];
const rollerAt = (x: number): Place => [x, BELT.top - 0.02, BELT.z];
const ROLLER_PLACES = map(range(PIER.left + 0.3, PIER.right - 0.15, 0.2), rollerAt);

/** Bronze bollards along the front edge, where the boats tie up. */
const BOLLARD_ARGUMENTS: CylinderArguments = [0.08, 0.1, 0.26, 14];
export const BOLLARD_PLACES: readonly Place[] = [
  [PIER.left + 0.25, PIER.top + 0.13, PIER.front - 0.15],
  [0.6, PIER.top + 0.13, PIER.front - 0.15],
  [PIER.right - 0.3, PIER.top + 0.13, PIER.front - 0.15],
];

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
const DECK = map(PIER_BLOCKS, renderBlock);
const PILES = map(PILE_PLACES, renderPile);
const ROLLERS = map(ROLLER_PLACES, renderRoller);
const BOLLARDS = map(BOLLARD_PLACES, renderBollard);

/** The pier on its teak piles, the roller belt down its middle, and the bollards on its edge. */
export const HarbourPier = () => (
  <>
    {DECK}
    {PILES}
    {ROLLERS}
    {BOLLARDS}
  </>
);
