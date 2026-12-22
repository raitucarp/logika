import React from "react";
import { Box, Cylinder } from "@react-three/drei";
import { map } from "lodash-es";
import { CatmullRomCurve3, DoubleSide, TubeGeometry, Vector3 } from "three";
import { DaluangPaint, DaluangSurface } from "@/components/daluang/DaluangSurface";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { CASTS_AND_RECEIVES_SHADOW } from "@/components/daluang/shadows";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import * as Scene from "@/components/ui/Scene";
import type { Place } from "./DioramaBlock";

type CylinderArguments = [number, number, number, number, number?, boolean?, number?, number?];

const ZINC_TEXTURE: DaluangTexture = "seng-bercat";
/** Open half-pipes are seen from inside as well as out. */
const ZINC_LOOK = { ...DALUANG_MATERIALS.paintedZinc, side: DoubleSide };
const PLASTIC_LOOK = { color: "#3b78a8", roughness: 0.42 };
const RUBBER_LOOK = { color: "#b8423a", roughness: 0.8 };
const CABLE_LOOK = { color: "#22242c", roughness: 0.6 };

/** A half-pipe gutter along the eave, open to the sky, and the pipe that takes the rain down past the banana. */
const GUTTER_ARGUMENTS: CylinderArguments = [0.07, 0.07, 4.8, 12, 1, true, Math.PI / 2, Math.PI];
const GUTTER_PLACE: Place = [-1, 2.27, -1.32];
const GUTTER_TURN: Place = [0, 0, Math.PI / 2];
const DOWNPIPE_ARGUMENTS: CylinderArguments = [0.035, 0.035, 2.25, 10];
const DOWNPIPE_PLACE: Place = [1.36, 1.14, -1.32];

const BUCKET_ARGUMENTS: CylinderArguments = [0.19, 0.15, 0.3, 18];
const BUCKET_PLACE: Place = [1.05, 0.15, -0.95];
const SANDAL_SIZE: [number, number, number] = [0.1, 0.025, 0.26];
const SANDAL_PLACES: readonly Place[] = [
  [-0.62, 0.135, -0.38],
  [-0.46, 0.135, -0.34],
];
const SANDAL_TURN: Place = [0, 0.15, 0];

/** The kampung's power line: it leaves the eave and sags to the street lamp. */
const CABLE_POINTS: readonly Place[] = [
  [0.9, 2.3, -1.38],
  [1.6, 1.95, 0.2],
  [2.3, 2.25, 1.6],
  [2.65, 2.62, 2.15],
];
const toVector = ([x, y, z]: Place) => new Vector3(x, y, z);
const CABLE_GEOMETRY = new TubeGeometry(new CatmullRomCurve3(map(CABLE_POINTS, toVector)), 32, 0.014, 6);

const Gutter = () => (
  <>
    <Cylinder args={GUTTER_ARGUMENTS} position={GUTTER_PLACE} rotation={GUTTER_TURN} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangSurface look={ZINC_LOOK} texture={ZINC_TEXTURE} />
    </Cylinder>
    <Cylinder args={DOWNPIPE_ARGUMENTS} position={DOWNPIPE_PLACE} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangSurface look={ZINC_LOOK} texture={ZINC_TEXTURE} />
    </Cylinder>
  </>
);

interface SandalProps {
  readonly place: Place;
}

const Sandal = ({ place }: SandalProps) => (
  <Box args={SANDAL_SIZE} position={place} rotation={SANDAL_TURN} {...CASTS_AND_RECEIVES_SHADOW}>
    <DaluangPaint look={RUBBER_LOOK} />
  </Box>
);
const renderSandal = (place: Place, index: number) => <Sandal key={index} place={place} />;
const SANDALS = map(SANDAL_PLACES, renderSandal);

/** The small things that say someone lives here: a gutter, a bucket under it, sandals, and a sagging power line. */
export const DioramaProps = () => (
  <>
    <Gutter />
    <Cylinder args={BUCKET_ARGUMENTS} position={BUCKET_PLACE} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangPaint look={PLASTIC_LOOK} />
    </Cylinder>
    {SANDALS}
    <Scene.Mesh geometry={CABLE_GEOMETRY} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangPaint look={CABLE_LOOK} />
    </Scene.Mesh>
  </>
);
