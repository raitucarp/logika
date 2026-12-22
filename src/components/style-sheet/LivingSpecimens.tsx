import React from "react";
import { map } from "lodash-es";
import { Cylinder, Plane, Sphere, Torus } from "@react-three/drei";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import * as Scene from "@/components/ui/Scene";
import { DaluangSurface, DaluangWindSurface } from "@/components/daluang/DaluangSurface";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import type { Position } from "./Pedestal";
import { CASTS_AND_RECEIVES_SHADOW, CASTS_SHADOW, RECEIVES_SHADOW } from "@/components/daluang/shadows";

type Rotation = [number, number, number];

const CLOTH_TEXTURE: DaluangTexture = "tenun-soga";
const LEAF_TEXTURE: DaluangTexture = "daun-pisang";
const BASIN_TEXTURE: DaluangTexture = "papan-kayu-aus";

const CLOTH_ARGUMENTS: [number, number, number, number] = [1.2, 1.5, 32, 32];
const CLOTH_POSITION: Position = [0, 0.95, 0];
/** Wind: a slow, shallow ripple, never a flag in a storm. */
const CLOTH_WIND = { factor: 0.22, speed: 1.1 } as const;
const LEAF_ARGUMENTS: [number, number, number] = [0.32, 24, 16];
const LEAF_SCALE: Position = [1, 0.22, 0.55];
const LEAF_WIND = { factor: 0.08, speed: 1.6 } as const;
const LEAF_PLACES: readonly { readonly position: Position; readonly rotation: Rotation }[] = [
  { position: [0, 0.55, 0], rotation: [0.2, 0, 0.3] },
  { position: [0.28, 0.75, 0.1], rotation: [-0.3, 0.8, -0.4] },
  { position: [-0.26, 0.82, -0.08], rotation: [0.4, -0.7, 0.5] },
  { position: [0.05, 1.02, 0.05], rotation: [0.1, 1.6, -0.2] },
];
const BASIN_ARGUMENTS: [number, number, number, number] = [0.62, 0.12, 20, 72];
const BASIN_POSITION: Position = [0, 0.12, 0];
const FLAT: Rotation = [Math.PI / 2, 0, 0];
const WATER_ARGUMENTS: [number, number, number, number] = [0.62, 0.62, 0.08, 64];
const WATER_POSITION: Position = [0, 0.1, 0];

interface LeafProps {
  readonly position: Position;
  readonly rotation: Rotation;
}

/** One leaf, swaying a little in the wind. */
const Leaf = ({ position, rotation }: LeafProps) => (
  <Sphere args={LEAF_ARGUMENTS} position={position} rotation={rotation} scale={LEAF_SCALE} {...CASTS_SHADOW}>
    <DaluangWindSurface look={DALUANG_MATERIALS.leaf} texture={LEAF_TEXTURE} wind={LEAF_WIND} />
  </Sphere>
);

const renderLeaf = (leafPlace: LeafProps, index: number) => <Leaf key={index} {...leafPlace} />;
const LEAVES = map(LEAF_PLACES, renderLeaf);

/** A woven soga cloth hanging in a soft breeze; its sheen shows the weave catching light. */
export const ClothSpecimen = () => (
  <Plane args={CLOTH_ARGUMENTS} position={CLOTH_POSITION} {...CASTS_SHADOW}>
    <DaluangWindSurface look={DALUANG_MATERIALS.wovenCloth} texture={CLOTH_TEXTURE} wind={CLOTH_WIND} />
  </Plane>
);

/** A small cluster of leaves, translucent at the edges where the sun passes through. */
export const LeafSpecimen = () => <Scene.Group>{LEAVES}</Scene.Group>;

/** Still indigo water in a wooden basin. */
export const WaterSpecimen = () => (
  <Scene.Group>
    <Torus args={BASIN_ARGUMENTS} position={BASIN_POSITION} rotation={FLAT} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangSurface look={DALUANG_MATERIALS.carvedWood} texture={BASIN_TEXTURE} />
    </Torus>
    <Cylinder args={WATER_ARGUMENTS} position={WATER_POSITION} {...RECEIVES_SHADOW}>
      <Scene.PhysicalMaterial {...DALUANG_MATERIALS.water} />
    </Cylinder>
  </Scene.Group>
);
