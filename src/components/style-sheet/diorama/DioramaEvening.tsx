import React from "react";
import { Box, Capsule, Cylinder, Plane, Sphere } from "@react-three/drei";
import { map } from "lodash-es";
import { DoubleSide } from "three";
import { DaluangPaint, DaluangSurface } from "@/components/daluang/DaluangSurface";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { CASTS_AND_RECEIVES_SHADOW } from "@/components/daluang/shadows";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import * as Scene from "@/components/ui/Scene";
import type { Place } from "./DioramaBlock";

type CylinderArguments = [number, number, number, number];
type PlaneArguments = [number, number, number, number];

/** Cloth on a line is seen from both sides. */
const CLOTH_LOOK = { ...DALUANG_MATERIALS.wovenCloth, side: DoubleSide };
const BAMBOO_LOOK = { color: "#b89a5a", roughness: 0.6 };
const SKIN_LOOK = { color: "#9a6440", roughness: 0.7 };
const SARONG_LOOK = { color: "#2f4f6e", roughness: 0.85 };
const CLAY_LOOK = DALUANG_MATERIALS.firedClay;
const { carvedWood: BASKET_LOOK, wovenCloth: FOLDED_LOOK } = DALUANG_MATERIALS;
const STOVE_TEXTURE: DaluangTexture = "bata-terakota";
const BASKET_TEXTURE: DaluangTexture = "anyaman-rotan";
const FOLDED_TEXTURE: DaluangTexture = "tenun-soga";

/** A clothesline across the front of the yard, where the long shadows of the banana and the lamp reach it. */
const LINE_HEIGHT = 1.8;
const POST_ARGUMENTS: CylinderArguments = [0.04, 0.05, LINE_HEIGHT, 8];
const POST_PLACES: readonly Place[] = [
  [-3, LINE_HEIGHT / 2, 1.5],
  [-0.4, LINE_HEIGHT / 2, 1.5],
];
const LINE_ARGUMENTS: CylinderArguments = [0.01, 0.01, 2.6, 6];
const LINE_PLACE: Place = [-1.7, LINE_HEIGHT - 0.04, 1.5];
const LINE_TURN: Place = [0, 0, Math.PI / 2];

interface HangingCloth {
  readonly key: string;
  readonly size: PlaneArguments;
  readonly place: Place;
  readonly texture: DaluangTexture;
}

/** Two cloths still hang; the third is already in the basket. */
const CLOTHS: readonly HangingCloth[] = [
  { key: "batik", size: [0.8, 1, 8, 8], place: [-2.45, LINE_HEIGHT - 0.54, 1.5], texture: "batik-nila" },
  { key: "tenun", size: [0.6, 0.8, 8, 8], place: [-1.65, LINE_HEIGHT - 0.44, 1.5], texture: "tenun-soga" },
];

const BASKET_ARGUMENTS: CylinderArguments = [0.32, 0.24, 0.28, 16];
const BASKET_PLACE: Place = [-0.75, 0.14, 2.25];
const FOLDED_SIZE: Place = [0.4, 0.08, 0.3];
const FOLDED_PLACE: Place = [-0.75, 0.3, 2.25];

/** Someone taking the washing in, reaching up to the line: a rough figure until the forms are modelled. */
const FIGURE_PLACE: Place = [-1.15, 0, 1.9];
const BODY_ARGUMENTS: [number, number, number, number] = [0.17, 0.7, 6, 12];
const BODY_PLACE: Place = [0, 0.55, 0];
const HEAD_ARGUMENTS: [number, number, number] = [0.13, 16, 12];
const HEAD_PLACE: Place = [0, 1.22, 0];
const ARM_ARGUMENTS: [number, number, number, number] = [0.05, 0.55, 4, 8];
const ARM_PLACE: Place = [-0.12, 1.25, -0.15];
const ARM_TURN: Place = [-0.5, 0, 0.35];

/** A clay stove by the house, lit for the evening meal. */
const STOVE_PLACE: Place = [2.2, 0, -2.3];
const STOVE_SIZE: Place = [0.6, 0.45, 0.5];
const STOVE_BODY_PLACE: Place = [0, 0.225, 0];
const POT_ARGUMENTS: CylinderArguments = [0.2, 0.16, 0.22, 16];
const POT_PLACE: Place = [0, 0.56, 0];

interface PostProps {
  readonly place: Place;
}

const Post = ({ place }: PostProps) => (
  <Cylinder args={POST_ARGUMENTS} position={place} {...CASTS_AND_RECEIVES_SHADOW}>
    <DaluangPaint look={BAMBOO_LOOK} />
  </Cylinder>
);
const renderPost = (place: Place, index: number) => <Post key={index} place={place} />;
const POSTS = map(POST_PLACES, renderPost);

const Cloth = ({ size, place, texture }: HangingCloth) => (
  <Plane args={size} position={place} {...CASTS_AND_RECEIVES_SHADOW}>
    <DaluangSurface look={CLOTH_LOOK} texture={texture} />
  </Plane>
);
const renderCloth = ({ key, ...cloth }: HangingCloth) => <Cloth key={key} {...cloth} />;
const HUNG_CLOTHS = map(CLOTHS, renderCloth);

const Figure = () => (
  <Scene.Group position={FIGURE_PLACE}>
    <Capsule args={BODY_ARGUMENTS} position={BODY_PLACE} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangPaint look={SARONG_LOOK} />
    </Capsule>
    <Sphere args={HEAD_ARGUMENTS} position={HEAD_PLACE} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangPaint look={SKIN_LOOK} />
    </Sphere>
    <Capsule args={ARM_ARGUMENTS} position={ARM_PLACE} rotation={ARM_TURN} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangPaint look={SKIN_LOOK} />
    </Capsule>
  </Scene.Group>
);

const Stove = () => (
  <Scene.Group position={STOVE_PLACE}>
    <Box args={STOVE_SIZE} position={STOVE_BODY_PLACE} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangSurface look={CLAY_LOOK} texture={STOVE_TEXTURE} />
    </Box>
    <Cylinder args={POT_ARGUMENTS} position={POT_PLACE} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangPaint look={CLAY_LOOK} />
    </Cylinder>
  </Scene.Group>
);

/**
 * The evidence of the hour: a clothesline being emptied where the long shadows land, a basket of folded cloth, and a
 * stove lit for supper. Read together with the shadows, they say the sun is low in the west.
 */
export const DioramaEvening = () => (
  <>
    {POSTS}
    <Cylinder args={LINE_ARGUMENTS} position={LINE_PLACE} rotation={LINE_TURN} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangPaint look={BAMBOO_LOOK} />
    </Cylinder>
    {HUNG_CLOTHS}
    <Cylinder args={BASKET_ARGUMENTS} position={BASKET_PLACE} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangSurface look={BASKET_LOOK} texture={BASKET_TEXTURE} />
    </Cylinder>
    <Box args={FOLDED_SIZE} position={FOLDED_PLACE} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangSurface look={FOLDED_LOOK} texture={FOLDED_TEXTURE} />
    </Box>
    <Figure />
    <Stove />
  </>
);
