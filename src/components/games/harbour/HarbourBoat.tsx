import React from "react";
import { Box, Cylinder, Sphere } from "@react-three/drei";
import { map } from "lodash-es";
import { CatmullRomCurve3, DoubleSide, TubeGeometry, Vector3 } from "three";
import { DaluangPaint, DaluangSurface } from "@/components/daluang/DaluangSurface";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { CASTS_AND_RECEIVES_SHADOW } from "@/components/daluang/shadows";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import * as Scene from "@/components/ui/Scene";
import { BoatSway } from "./BoatSway";
import { DIORAMA_LAYOUT, type HarbourLayout } from "./harbour-layout";

type SphereArguments = [number, number, number, number, number, number, number];
type CylinderArguments = [number, number, number, number];
type BoxArguments = [number, number, number];

const { carvedWood, wovenCloth } = DALUANG_MATERIALS;
const HULL_TEXTURE: DaluangTexture = "kayu-perahu-1";
const FLOOR_TEXTURE: DaluangTexture = "kayu-perahu-2";
const BAMBOO_TEXTURE: DaluangTexture = "bambu-1";
/** The hull is open at the top, so its inside shows too. */
const HULL_LOOK = { ...carvedWood, side: DoubleSide };
const ROPE_LOOK = { color: "#c9a66b", roughness: 0.95, metalness: 0 };

/** Moored along the front of the pier, bow toward the warehouses' end, low in the water. */
export const BOAT_PLACE: Place = [-1.9, -0.25, 2.3];
/** The lower half of a sphere, drawn long and shallow: the bowl of a wooden perahu. */
const HULL_ARGUMENTS: SphereArguments = [1, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2];
const HULL_SCALE: Place = [1.55, 0.42, 0.52];
/** Weathered dark wood under a painted band along the rim, as a harbour perahu is kept. */
const HULL_TINT = "#8c6a48";
const BAND_ARGUMENTS: [number, number, number, number, number, boolean] = [1, 1, 0.09, 32, 1, true];
const BAND_SCALE: Place = [1.56, 1, 0.53];
const BAND_PLACE: Place = [0, -0.045, 0];
const BAND_LOOK = { color: "#e9dfc6", roughness: 0.7, metalness: 0, side: DoubleSide };
const FLOOR_SIZE: BoxArguments = [2.4, 0.04, 0.72];
const FLOOR_PLACE: Place = [0, -0.1, 0];
/** Bow and stern posts rise and lean outward, as on the perahu of the north coast. */
const POST_SIZE: BoxArguments = [0.09, 0.5, 0.11];
const BOW_PLACE: Place = [1.5, 0.14, 0];
const BOW_TURN: Place = [0, 0, -0.45];
const STERN_PLACE: Place = [-1.5, 0.12, 0];
const STERN_TURN: Place = [0, 0, 0.5];
const MAST_ARGUMENTS: CylinderArguments = [0.03, 0.04, 1.75, 10];
const MAST_PLACE: Place = [-0.15, 0.78, 0];
/** The sail is furled along its boom: a roll of soga cloth, the one warm colour on the water. */
const SAIL_ARGUMENTS: CylinderArguments = [0.075, 0.06, 1.55, 14];
const SAIL_PLACE: Place = [-0.35, 0.42, 0.02];
const SAIL_TURN: Place = [0, 0, Math.PI / 2 - 0.12];
const SAIL_TEXTURE: DaluangTexture = "tenun-soga";
/** Two crates still aboard, waiting their turn on the belt. */
const CARGO_SIZE: BoxArguments = [0.36, 0.3, 0.36];
const CARGO_PLACES: readonly Place[] = [
  [0.55, 0.07, -0.05],
  [0.92, 0.07, 0.08],
];
const CARGO_TEXTURE: DaluangTexture = "jati-2";

/** The mooring line, from the bow post across to the bollard in the middle of the pier, sagging over the water. */
const ROPE_POINTS: readonly Place[] = [
  [-0.75, 0.0, 2.3],
  [-0.2, -0.12, 2.0],
  [0.3, 0.08, 1.65],
  [0.6, 0.31, 1.45],
];
const toVector = ([x, y, z]: Place) => new Vector3(x, y, z);
const ROPE_GEOMETRY = new TubeGeometry(new CatmullRomCurve3(map(ROPE_POINTS, toVector)), 24, 0.016, 6);

interface PlacedProps {
  readonly place: Place;
}

const Crate = ({ place }: PlacedProps) => (
  <Box args={CARGO_SIZE} position={place} {...CASTS_AND_RECEIVES_SHADOW}>
    <DaluangSurface look={carvedWood} texture={CARGO_TEXTURE} />
  </Box>
);
const renderCrate = (place: Place, index: number) => <Crate key={index} place={place} />;
const CARGO = map(CARGO_PLACES, renderCrate);

const MooredBoat = () => (
  <>
    <Scene.Group position={BOAT_PLACE}>
      <BoatSway>
        <Sphere args={HULL_ARGUMENTS} scale={HULL_SCALE} {...CASTS_AND_RECEIVES_SHADOW}>
          <DaluangSurface look={HULL_LOOK} texture={HULL_TEXTURE} tint={HULL_TINT} />
        </Sphere>
        <Cylinder args={BAND_ARGUMENTS} position={BAND_PLACE} scale={BAND_SCALE} {...CASTS_AND_RECEIVES_SHADOW}>
          <DaluangPaint look={BAND_LOOK} />
        </Cylinder>
        <Box args={FLOOR_SIZE} position={FLOOR_PLACE} {...CASTS_AND_RECEIVES_SHADOW}>
          <DaluangSurface look={carvedWood} texture={FLOOR_TEXTURE} />
        </Box>
        <Box args={POST_SIZE} position={BOW_PLACE} rotation={BOW_TURN} {...CASTS_AND_RECEIVES_SHADOW}>
          <DaluangSurface look={carvedWood} texture={HULL_TEXTURE} />
        </Box>
        <Box args={POST_SIZE} position={STERN_PLACE} rotation={STERN_TURN} {...CASTS_AND_RECEIVES_SHADOW}>
          <DaluangSurface look={carvedWood} texture={HULL_TEXTURE} />
        </Box>
        <Cylinder args={MAST_ARGUMENTS} position={MAST_PLACE} {...CASTS_AND_RECEIVES_SHADOW}>
          <DaluangSurface look={carvedWood} texture={BAMBOO_TEXTURE} />
        </Cylinder>
        <Cylinder args={SAIL_ARGUMENTS} position={SAIL_PLACE} rotation={SAIL_TURN} {...CASTS_AND_RECEIVES_SHADOW}>
          <DaluangSurface look={wovenCloth} texture={SAIL_TEXTURE} />
        </Cylinder>
        {CARGO}
      </BoatSway>
    </Scene.Group>
    <Scene.Mesh geometry={ROPE_GEOMETRY} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangPaint look={ROPE_LOOK} />
    </Scene.Mesh>
  </>
);

interface HarbourBoatProps {
  readonly layout?: HarbourLayout;
}

/** A wooden perahu with its sail furled and two crates aboard, tied to the pier beside the start of the belt. */
export const HarbourBoat = ({ layout = DIORAMA_LAYOUT }: HarbourBoatProps) => {
  const moored: Place = [layout.shift, 0, 0];
  return (
    <Scene.Group position={moored}>
      <MooredBoat />
    </Scene.Group>
  );
};
