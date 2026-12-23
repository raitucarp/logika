import React from "react";
import { map, range } from "lodash-es";
import { Cylinder, Sphere } from "@react-three/drei";
import { Vector2 } from "three";
import { DaluangPaint, DaluangSurface } from "@/components/daluang/DaluangSurface";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { CASTS_AND_RECEIVES_SHADOW } from "@/components/daluang/shadows";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import * as Scene from "@/components/ui/Scene";
import { createBananaLeaf } from "./banana-leaf";
import type { Place } from "./DioramaBlock";
import { SilhouetteCaster } from "@/components/daluang/SilhouetteCaster";

type LatheArguments = [Vector2[], number];

interface PotProps {
  readonly position: Place;
}

const { bananaStem, firedClay, leaf } = DALUANG_MATERIALS;
/** Clay weathered by sun and water, so it does not compete with the soga cloth for the eye. */
const WEATHERED_CLAY = { ...firedClay, color: "#8f6a58" };
const BUSH_LEAF_TEXTURE: DaluangTexture = "daun-pisang";
/** The banana's leaves are torn by the wind; its oldest, lowest leaves have dried, as on any kampung banana. */
const GREEN_LEAF_TEXTURE: DaluangTexture = "daun-pisang-1";
const DRY_LEAF_TEXTURE: DaluangTexture = "daun-pisang-2";
const LEAN_STEPS = 3;
const OLDEST_STEP = 2;
const ROUND_SEGMENTS = 28;
const toPoint = ([radius, height]: readonly [number, number]) => new Vector2(radius, height);

/** A gentong, the fired-clay water jar of a kampung yard: wide belly, narrow neck, rolled lip. */
const JAR_PROFILE = [
  [0.001, 0],
  [0.22, 0.02],
  [0.33, 0.18],
  [0.37, 0.4],
  [0.31, 0.6],
  [0.19, 0.72],
  [0.17, 0.76],
  [0.21, 0.8],
] as const;
const JAR_ARGUMENTS: LatheArguments = [[...map(JAR_PROFILE, toPoint)], ROUND_SEGMENTS];
const JAR_PLACE: Place = [-2.7, 0.12, -0.6];

const POT_PROFILE = [
  [0.001, 0],
  [0.13, 0],
  [0.17, 0.26],
  [0.2, 0.3],
] as const;
const POT_ARGUMENTS: LatheArguments = [[...map(POT_PROFILE, toPoint)], ROUND_SEGMENTS];
const BUSH_ARGUMENTS: [number, number, number] = [0.26, 18, 12];
const BUSH_PLACE: Place = [0, 0.42, 0];
const BUSH_SCALE: Place = [1, 0.8, 1];
const BUSH_WIND = 0.03;
const POT_PLACES: readonly Place[] = [
  [0.15, 0.12, -0.6],
  [-2.6, 0.12, -2.6],
];

/** Out in the open yard, so its long evening shadow reaches across to the clothesline. */
const BANANA_PLACE: Place = [2.5, 0, 0.3];
const STEM_ARGUMENTS: [number, number, number, number] = [0.1, 0.17, 2, 12];
const STEM_PLACE: Place = [0, 1, 0];
const CROWN_PLACE: Place = [0, 1.95, 0];
const LEAF_COUNT = 7;
const LEAF_GEOMETRY = createBananaLeaf(1.9, 0.55);
const LEAF_WIND = 0.05;

const Jar = () => (
  <Scene.Mesh position={JAR_PLACE} {...CASTS_AND_RECEIVES_SHADOW}>
    <latheGeometry args={JAR_ARGUMENTS} />
    <DaluangPaint look={WEATHERED_CLAY} />
  </Scene.Mesh>
);

const Pot = ({ position }: PotProps) => (
  <Scene.Group position={position}>
    <Scene.Mesh {...CASTS_AND_RECEIVES_SHADOW}>
      <latheGeometry args={POT_ARGUMENTS} />
      <DaluangPaint look={WEATHERED_CLAY} />
    </Scene.Mesh>
    <Sphere args={BUSH_ARGUMENTS} position={BUSH_PLACE} scale={BUSH_SCALE} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangSurface look={leaf} texture={BUSH_LEAF_TEXTURE} wind={BUSH_WIND} />
    </Sphere>
  </Scene.Group>
);

const renderPot = (position: Place, index: number) => <Pot key={index} position={position} />;
const POTS = map(POT_PLACES, renderPot);

/** One banana leaf, turned around the stem and leaning out, the outer leaves lower than the inner ones. */
function renderLeaf(index: number) {
  const turn: Place = [0, (index / LEAF_COUNT) * Math.PI * 2, 0];
  const step = index % LEAN_STEPS;
  const lean: Place = [0.6 + step * 0.2, 0, 0];
  const texture = step === OLDEST_STEP ? DRY_LEAF_TEXTURE : GREEN_LEAF_TEXTURE;
  return (
    <Scene.Group key={index} rotation={turn}>
      <Scene.Group rotation={lean}>
        <Scene.Mesh geometry={LEAF_GEOMETRY} {...CASTS_AND_RECEIVES_SHADOW}>
          <DaluangSurface look={leaf} texture={texture} wind={LEAF_WIND} />
        </Scene.Mesh>
      </Scene.Group>
    </Scene.Group>
  );
}

const LEAVES = map(range(LEAF_COUNT), renderLeaf);

const BananaTree = () => (
  <Scene.Group position={BANANA_PLACE}>
    <Cylinder args={STEM_ARGUMENTS} position={STEM_PLACE} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangPaint look={bananaStem} />
    </Cylinder>
    <Scene.Group position={CROWN_PLACE}>{LEAVES}</Scene.Group>
  </Scene.Group>
);

/** The living part of the yard: a water jar, potted plants and a banana tree swaying in the wind. */
export const DioramaGarden = () => (
  <>
    <Jar />
    {POTS}
    <SilhouetteCaster>
      <BananaTree />
    </SilhouetteCaster>
  </>
);
