import React from "react";
import { Cylinder, Plane, Sphere } from "@react-three/drei";
import { DaluangSurface } from "@/components/daluang/DaluangSurface";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { CASTS_AND_RECEIVES_SHADOW, CASTS_SHADOW } from "@/components/daluang/shadows";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import { useStyleTrial } from "@/components/daluang/style-trial";
import * as Scene from "@/components/ui/Scene";
import type { Place } from "./DioramaBlock";

const { bronze, energy, wovenCloth } = DALUANG_MATERIALS;
const BRONZE_TEXTURE: DaluangTexture = "perunggu-1";
const CLOTH_TEXTURE: DaluangTexture = "tenun-soga";

const LAMP_PLACE: Place = [2.65, 0, 2.15];
const POLE_ARGUMENTS: [number, number, number, number] = [0.045, 0.07, 2.6, 12];
const POLE_PLACE: Place = [0, 1.3, 0];
const CAP_ARGUMENTS: [number, number, number, number] = [0.06, 0.2, 0.14, 12];
const CAP_PLACE: Place = [0, 2.72, 0];
const BULB_ARGUMENTS: [number, number, number] = [0.15, 24, 16];
const BULB_PLACE: Place = [0, 2.55, 0];
/** The lamp lights its own corner of the yard after dusk; by day it only glows. */
const LAMP_LIGHT_PLACE: Place = [0, 2.45, 0];
const LAMP_LIGHT_COLOR = "#5fd3dc";
const LAMP_LIGHT_INTENSITY = 1.2;
/** Only just lit at dusk: the soga cloth on the line, not the bulb, is the one colour that calls the eye. */
const DUSK_BULB = { ...energy, emissiveIntensity: 1.6 };
const LAMP_LIGHT_REACH = 4.5;
/** Fondasi: an oil lamp in the print's oker, its pool small and a step quieter than the stove's fire. */
const OIL_BULB = { color: "#e9b25a", emissive: "#e0a050", emissiveIntensity: 1.3, roughness: 0.6, metalness: 0 };
const OIL_LIGHT_COLOR = "#e0a050";
const OIL_LIGHT_REACH = 4;
const ELECTRIC_LAMP = { bulb: DUSK_BULB, color: LAMP_LIGHT_COLOR, reach: LAMP_LIGHT_REACH };
const OIL_LAMP = { bulb: OIL_BULB, color: OIL_LIGHT_COLOR, reach: OIL_LIGHT_REACH };

const LINE_ARGUMENTS: [number, number, number, number] = [0.012, 0.012, 1.75, 6];
const LINE_PLACE: Place = [-0.33, 2.12, -1.42];
const LINE_TURN: Place = [0, 0, Math.PI / 2];
const CLOTH_ARGUMENTS: [number, number, number, number] = [0.9, 0.75, 10, 10];
const CLOTH_PLACE: Place = [-0.45, 1.74, -1.38];
/** Turned upside down so its free hem, not the edge pegged to the line, catches the wind. */
const CLOTH_TURN: Place = [0, 0, Math.PI];
const CLOTH_WIND = 0.12;

/** A bronze street lamp whose bulb is the scene's one source of light energy. */
function StreetLamp() {
  const { hasFoundation } = useStyleTrial();
  const { bulb, color, reach } = hasFoundation ? OIL_LAMP : ELECTRIC_LAMP;
  return (
    <Scene.Group position={LAMP_PLACE}>
      <Cylinder args={POLE_ARGUMENTS} position={POLE_PLACE} {...CASTS_AND_RECEIVES_SHADOW}>
        <DaluangSurface look={bronze} texture={BRONZE_TEXTURE} />
      </Cylinder>
      <Cylinder args={CAP_ARGUMENTS} position={CAP_PLACE} {...CASTS_SHADOW}>
        <DaluangSurface look={bronze} texture={BRONZE_TEXTURE} />
      </Cylinder>
      <Sphere args={BULB_ARGUMENTS} position={BULB_PLACE}>
        <Scene.StandardMaterial {...bulb} />
      </Sphere>
      <pointLight position={LAMP_LIGHT_PLACE} color={color} intensity={LAMP_LIGHT_INTENSITY} distance={reach} />
    </Scene.Group>
  );
}

/** A soga-dyed cloth drying on a line strung between the terrace posts. */
const DryingCloth = () => (
  <>
    <Cylinder args={LINE_ARGUMENTS} position={LINE_PLACE} rotation={LINE_TURN}>
      <DaluangSurface look={bronze} texture={BRONZE_TEXTURE} />
    </Cylinder>
    <Plane args={CLOTH_ARGUMENTS} position={CLOTH_PLACE} rotation={CLOTH_TURN} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangSurface look={wovenCloth} texture={CLOTH_TEXTURE} wind={CLOTH_WIND} />
    </Plane>
  </>
);

/** The lamp in the yard and the washing on the line. */
export const DioramaLamp = () => (
  <>
    <StreetLamp />
    <DryingCloth />
  </>
);
