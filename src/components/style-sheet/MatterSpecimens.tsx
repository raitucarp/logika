import React from "react";
import { Dodecahedron, RoundedBox, Sphere, Torus } from "@react-three/drei";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { DaluangSurface } from "@/components/daluang/DaluangSurface";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import type { Position } from "./Pedestal";
import { CASTS_AND_RECEIVES_SHADOW, CASTS_SHADOW } from "@/components/daluang/shadows";

type Rotation = [number, number, number];

const WOOD_TEXTURE: DaluangTexture = "kayu-jati-serat";
const STONE_TEXTURE: DaluangTexture = "batu-andesit";
const BRONZE_TEXTURE: DaluangTexture = "perunggu-patina";
const PRADA_TEXTURE: DaluangTexture = "prada-lak";

const WOOD_ARGUMENTS: [number, number, number] = [1.1, 0.9, 1.1];
const WOOD_RADIUS = 0.08;
const WOOD_SMOOTHNESS = 4;
const WOOD_POSITION: Position = [0, 0.45, 0];
const WOOD_ROTATION: Rotation = [0, 0.5, 0];
const STONE_ARGUMENTS: [number, number] = [0.62, 1];
const STONE_POSITION: Position = [0, 0.5, 0];
const STONE_SCALE: Position = [1, 0.78, 0.92];
const BRONZE_ARGUMENTS: [number, number, number] = [0.58, 48, 32];
const BRONZE_POSITION: Position = [0, 0.62, 0];
const BRONZE_SCALE: Position = [1, 1.15, 1];
const PRADA_ARGUMENTS: [number, number, number, number] = [0.48, 0.12, 24, 96];
const PRADA_POSITION: Position = [0, 0.62, 0];
const PRADA_ROTATION: Rotation = [0.35, 0, 0.2];

/** A carved wooden block: matte, warm, with softened edges as if worn by hands. */
export const WoodSpecimen = () => (
  <RoundedBox
    args={WOOD_ARGUMENTS}
    radius={WOOD_RADIUS}
    smoothness={WOOD_SMOOTHNESS}
    position={WOOD_POSITION}
    rotation={WOOD_ROTATION}
    {...CASTS_AND_RECEIVES_SHADOW}
  >
    <DaluangSurface look={DALUANG_MATERIALS.carvedWood} texture={WOOD_TEXTURE} />
  </RoundedBox>
);

/** A river stone: rough, faceted, a little flattened. */
export const StoneSpecimen = () => (
  <Dodecahedron args={STONE_ARGUMENTS} position={STONE_POSITION} scale={STONE_SCALE} {...CASTS_AND_RECEIVES_SHADOW}>
    <DaluangSurface look={DALUANG_MATERIALS.riverStone} texture={STONE_TEXTURE} />
  </Dodecahedron>
);

/** A bronze vessel that mirrors the golden sun and the indigo shade. */
export const BronzeSpecimen = () => (
  <Sphere args={BRONZE_ARGUMENTS} position={BRONZE_POSITION} scale={BRONZE_SCALE} {...CASTS_SHADOW}>
    <DaluangSurface look={DALUANG_MATERIALS.bronze} texture={BRONZE_TEXTURE} />
  </Sphere>
);

/** A gilded ring: the one kind of surface that may glow, kept for pieces a player can use. */
export const PradaSpecimen = () => (
  <Torus args={PRADA_ARGUMENTS} position={PRADA_POSITION} rotation={PRADA_ROTATION} {...CASTS_SHADOW}>
    <DaluangSurface look={DALUANG_MATERIALS.prada} texture={PRADA_TEXTURE} />
  </Torus>
);
