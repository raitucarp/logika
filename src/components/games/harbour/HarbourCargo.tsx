import React, { useMemo } from "react";
import { Box, Cone, Cylinder } from "@react-three/drei";
import { flatMap, map } from "lodash-es";
import { DaluangPaint, DaluangSurface } from "@/components/daluang/DaluangSurface";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { CASTS_AND_RECEIVES_SHADOW } from "@/components/daluang/shadows";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import * as Scene from "@/components/ui/Scene";
import { BELT } from "./HarbourPier";
import { GunnySack } from "./HarbourSack";
import { DIORAMA_LAYOUT, WAREHOUSE_FRONT, type HarbourLayout } from "./harbour-layout";

type BoxArguments = [number, number, number];
type CylinderArguments = [number, number, number, number];
type ConeArguments = [number, number, number];

const { carvedWood } = DALUANG_MATERIALS;
const CRATE_TEXTURE: DaluangTexture = "jati-2";
const BASKET_TEXTURE: DaluangTexture = "anyaman-rotan";
const BASKET_LOOK = { ...carvedWood, color: "#c29a62" };

/** Three crates riding the belt toward the warehouses, a little apart. */
const CRATE_SIZE: BoxArguments = [0.42, 0.36, 0.42];
const CRATE_HEIGHT = BELT.top + 0.03 + 0.18;
const BELT_CRATES: readonly Place[] = [
  [-1.25, CRATE_HEIGHT, BELT.z],
  [-0.05, CRATE_HEIGHT, BELT.z],
  [1.2, CRATE_HEIGHT, BELT.z],
];
const CRATE_TURNS: readonly Place[] = [
  [0, 0.06, 0],
  [0, -0.08, 0],
  [0, 0.03, 0],
];

/** Gunny sacks of spice, slumped against one another in front of each warehouse. */
const IN_FRONT = WAREHOUSE_FRONT + 0.3;
interface AlongRow {
  readonly x: number;
}

const sacksBy = ({ x }: AlongRow): Place[] => [
  [x - 0.8, 0, IN_FRONT - 0.05],
  [x - 0.5, 0, IN_FRONT + 0.08],
  [x - 0.66, 0, IN_FRONT + 0.3],
];

/** A rattan tray of spice in front of each door: cloves, nutmeg and pepper, each heaped in its own colour. */
const BASKET_ARGUMENTS: CylinderArguments = [0.27, 0.22, 0.12, 18];
const HEAP_ARGUMENTS: ConeArguments = [0.24, 0.2, 16];
const SPICE_LOOKS = [
  { color: "#4a2a1c", roughness: 1, metalness: 0 },
  { color: "#a0662f", roughness: 1, metalness: 0 },
  { color: "#2e2a26", roughness: 1, metalness: 0 },
];

interface PlacedProps {
  readonly place: Place;
}

interface CrateProps extends PlacedProps {
  readonly turn: Place;
}

interface TrayProps extends PlacedProps {
  readonly spice: (typeof SPICE_LOOKS)[number];
}

const Crate = ({ place, turn }: CrateProps) => (
  <Box args={CRATE_SIZE} position={place} rotation={turn} {...CASTS_AND_RECEIVES_SHADOW}>
    <DaluangSurface look={carvedWood} texture={CRATE_TEXTURE} />
  </Box>
);

const HEAP_LIFT: Place = [0, 0.16, 0];
const SpiceTray = ({ place, spice }: TrayProps) => (
  <Scene.Group position={place}>
    <Cylinder args={BASKET_ARGUMENTS} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangSurface look={BASKET_LOOK} texture={BASKET_TEXTURE} />
    </Cylinder>
    <Cone args={HEAP_ARGUMENTS} position={HEAP_LIFT} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangPaint look={spice} />
    </Cone>
  </Scene.Group>
);

const renderCrate = (place: Place, index: number) => <Crate key={index} place={place} turn={CRATE_TURNS[index]} />;
const renderSack = (place: Place, index: number) => <GunnySack key={index} place={place} index={index} />;
const renderTray = ({ x }: AlongRow, index: number) => {
  const place: Place = [x + 0.72, 0.06, IN_FRONT];
  const spice = SPICE_LOOKS[index % SPICE_LOOKS.length];
  return <SpiceTray key={x} place={place} spice={spice} />;
};
const CRATES = map(BELT_CRATES, renderCrate);

interface HarbourCargoProps {
  readonly layout?: HarbourLayout;
  /** The still diorama shows three crates riding the belt; in play the belt carries the level's own. */
  readonly hasBeltCrates?: boolean;
}

/** The cargo of a spice harbour: crates on the belt, sacks by the doors, and open trays of spice. */
export const HarbourCargo = ({ layout = DIORAMA_LAYOUT, hasBeltCrates = true }: HarbourCargoProps) => {
  const { warehouses } = layout;
  const sacks = useMemo(() => map(flatMap(warehouses, sacksBy), renderSack), [warehouses]);
  const trays = useMemo(() => map(warehouses, renderTray), [warehouses]);
  const beltCrates = hasBeltCrates ? CRATES : null;
  return (
    <>
      {beltCrates}
      {sacks}
      {trays}
    </>
  );
};
