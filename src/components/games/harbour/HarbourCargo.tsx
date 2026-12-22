import React from "react";
import { Box, Cone, Cylinder, Sphere } from "@react-three/drei";
import { flatMap, map } from "lodash-es";
import { DaluangPaint, DaluangSurface } from "@/components/daluang/DaluangSurface";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { CASTS_AND_RECEIVES_SHADOW } from "@/components/daluang/shadows";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import * as Scene from "@/components/ui/Scene";
import { BELT } from "./HarbourPier";
import { WAREHOUSE_ROW, WAREHOUSES } from "./HarbourWarehouses";

type BoxArguments = [number, number, number];
type CylinderArguments = [number, number, number, number];
type ConeArguments = [number, number, number];
type SphereArguments = [number, number, number];

const { carvedWood, wovenCloth } = DALUANG_MATERIALS;
const CRATE_TEXTURE: DaluangTexture = "jati-2";
const SACK_TEXTURE: DaluangTexture = "anyaman-1";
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
const SACK_ARGUMENTS: SphereArguments = [1, 16, 12];
/** Standing, a little squat, as a full sack settles. */
const SACK_SCALE: Place = [0.2, 0.26, 0.18];
const IN_FRONT = WAREHOUSE_ROW.z + WAREHOUSE_ROW.depth / 2 + 0.3;
interface AlongRow {
  readonly x: number;
}

const sacksBy = ({ x }: AlongRow): Place[] => [
  [x - 0.8, 0.24, IN_FRONT - 0.05],
  [x - 0.5, 0.24, IN_FRONT + 0.08],
  [x - 0.66, 0.24, IN_FRONT + 0.3],
];
const SACK_PLACES = flatMap(WAREHOUSES, sacksBy);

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
const Sack = ({ place }: PlacedProps) => (
  <Sphere args={SACK_ARGUMENTS} position={place} scale={SACK_SCALE} {...CASTS_AND_RECEIVES_SHADOW}>
    <DaluangSurface look={wovenCloth} texture={SACK_TEXTURE} />
  </Sphere>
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
const renderSack = (place: Place, index: number) => <Sack key={index} place={place} />;
const renderTray = ({ x }: AlongRow, index: number) => {
  const place: Place = [x + 0.72, 0.06, IN_FRONT];
  const spice = SPICE_LOOKS[index % SPICE_LOOKS.length];
  return <SpiceTray key={x} place={place} spice={spice} />;
};
const CRATES = map(BELT_CRATES, renderCrate);
const SACKS = map(SACK_PLACES, renderSack);
const TRAYS = map(WAREHOUSES, renderTray);

/** The cargo of a spice harbour: crates on the belt, sacks by the doors, and open trays of spice. */
export const HarbourCargo = () => (
  <>
    {CRATES}
    {SACKS}
    {TRAYS}
  </>
);
