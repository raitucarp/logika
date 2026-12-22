"use client";

import React from "react";
import { map } from "lodash-es";
import { Plane } from "@react-three/drei";
import { DaluangStage } from "@/components/daluang/DaluangStage";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import type { GraphicsQuality } from "@/components/daluang/quality";
import { Paragraph } from "@/components/ui/Blocks";
import { DaluangSurface } from "@/components/daluang/DaluangSurface";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import styleSheetCopy from "@/data/copy/style-sheet.json";
import { EnergySpecimen, GlassSpecimen } from "./LightSpecimens";
import { ClothSpecimen, LeafSpecimen, WaterSpecimen } from "./LivingSpecimens";
import { BronzeSpecimen, PradaSpecimen, StoneSpecimen, WoodSpecimen } from "./MatterSpecimens";
import { Pedestal, type Position } from "./Pedestal";
import { RECEIVES_SHADOW } from "@/components/daluang/shadows";

interface StyleSheetSceneProps {
  readonly quality?: GraphicsQuality;
}

interface SpecimenPlace {
  readonly key: string;
  readonly position: Position;
  readonly Specimen: () => React.ReactNode;
}

const { sceneLabel, stillPicture } = styleSheetCopy;
const SPACING = 2.8;
/** Three rows from back to front, in the order the legend lists them. */
const SPECIMEN_PLACES: readonly SpecimenPlace[] = [
  { key: "cloth", position: [-SPACING, 0, -SPACING], Specimen: ClothSpecimen },
  { key: "leaf", position: [0, 0, -SPACING], Specimen: LeafSpecimen },
  { key: "energy", position: [SPACING, 0, -SPACING], Specimen: EnergySpecimen },
  { key: "bronze", position: [-SPACING, 0, 0], Specimen: BronzeSpecimen },
  { key: "glass", position: [0, 0, 0], Specimen: GlassSpecimen },
  { key: "water", position: [SPACING, 0, 0], Specimen: WaterSpecimen },
  { key: "wood", position: [-SPACING, 0, SPACING], Specimen: WoodSpecimen },
  { key: "stone", position: [0, 0, SPACING], Specimen: StoneSpecimen },
  { key: "prada", position: [SPACING, 0, SPACING], Specimen: PradaSpecimen },
];
const CAMERA_POSITION: Position = [0, 6.8, 11.5];
const GROUND_TEXTURE: DaluangTexture = "anyaman-rotan";
const GROUND_REPEAT = 14;
const GROUND_ARGUMENTS: [number, number] = [60, 60];
const GROUND_ROTATION: Position = [-Math.PI / 2, 0, 0];
const STAGE_CLASS_NAME = "h-[70vh] min-h-[420px] w-full overflow-hidden rounded-3xl";
const STILL_CLASS_NAME = "rounded-3xl border border-ink/10 p-8 text-center";

const renderSpecimen = ({ key, position, Specimen }: SpecimenPlace) => (
  <Pedestal key={key} position={position}>
    <Specimen />
  </Pedestal>
);
const SPECIMENS = map(SPECIMEN_PLACES, renderSpecimen);

/** The ground the plinths stand on, catching their indigo shadows. */
const Ground = () => (
  <Plane args={GROUND_ARGUMENTS} rotation={GROUND_ROTATION} {...RECEIVES_SHADOW}>
    <DaluangSurface look={DALUANG_MATERIALS.ground} texture={GROUND_TEXTURE} repeat={GROUND_REPEAT} />
  </Plane>
);

const STILL_PICTURE = <Paragraph className={STILL_CLASS_NAME}>{stillPicture}</Paragraph>;

/** Nine specimens of Realisme Daluang on stone plinths, under the shared stage, light and finish. */
export const StyleSheetScene = ({ quality }: StyleSheetSceneProps) => (
  <DaluangStage
    label={sceneLabel}
    stillPicture={STILL_PICTURE}
    cameraPosition={CAMERA_POSITION}
    quality={quality}
    className={STAGE_CLASS_NAME}
  >
    <Ground />
    {SPECIMENS}
  </DaluangStage>
);
