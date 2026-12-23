import React, { useEffect } from "react";
import { compact } from "lodash-es";
import {
  Bloom,
  BrightnessContrast,
  EffectComposer,
  HueSaturation,
  N8AO,
  ToneMapping,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { DaluangInk } from "./DaluangInk";
import { DaluangInkRamp } from "./DaluangInkRamp";
import { FLAT_WASH_UNIFORM } from "./flat-wash";
import { DALUANG_COLORS } from "./palette";
import type { QualitySettings } from "./quality";
import { useStyleTrial } from "./style-trial";
import { ThreeSetup } from "./three-setup";

const washNoFlat = () => ThreeSetup.setUniform(FLAT_WASH_UNIFORM, 0);

interface DaluangFinishProps {
  readonly settings: QualitySettings;
}

/** Contact shadows in indigo, never grey: where forms touch, the shade turns blue like nila dye. */
const SHADE_OCCLUSION = { aoRadius: 1.6, distanceFalloff: 1, intensity: 3.2, color: DALUANG_COLORS.nila } as const;
/** Only what is brighter than white glows: gilded playable pieces and light sources, nothing else. */
const GILDED_GLOW = { luminanceThreshold: 1, luminanceSmoothing: 0.2, intensity: 0.7, mipmapBlur: true } as const;
/** AgX greys warm colours a little; this gives the paper and the dyes their warmth back. */
const WARM_GRADE = { saturation: 0.16, hue: 0 } as const;
const GENTLE_CONTRAST = { brightness: 0.01, contrast: 0.06 } as const;
const AGX = ToneMappingMode.AGX;
const PASS_KEYS = {
  occlusion: "occlusion",
  glow: "glow",
  grade: "grade",
  contrast: "contrast",
  tone: "tone",
  ink: "ink",
  ramp: "ramp",
} as const;

const IndigoOcclusion = () => <N8AO {...SHADE_OCCLUSION} />;
const GildedGlow = () => <Bloom {...GILDED_GLOW} />;
const WarmGrade = () => <HueSaturation {...WARM_GRADE} />;
const GentleContrast = () => <BrightnessContrast {...GENTLE_CONTRAST} />;
const FilmTone = () => <ToneMapping mode={AGX} />;

/** The finishing passes of a scene, ending in Tinta Daluang ink; lighter on weaker devices: occlusion, glow, crease
 * lines and hatching drop out first. */
export function DaluangFinish({ settings }: DaluangFinishProps) {
  const { hasAmbientOcclusion, hasBloom, multisampling, hasCreaseLines, hasHatching } = settings;
  const { hasInkRamp, hasPaperEdge, hasInkLines, hasFoundation } = useStyleTrial();
  /* The ramp disciplines colour; with it, every surface settles its brightness into flat washes. */
  const switchFlatWash = () => {
    ThreeSetup.setUniform(FLAT_WASH_UNIFORM, Number(hasInkRamp));
    return washNoFlat;
  };
  useEffect(switchFlatWash, [hasInkRamp]);
  const inkDetail = { hasCreases: hasCreaseLines, hasHatching, hasPaperEdge, hasInkLines, hasFoundation };
  /* The foundation paints final colours itself: occlusion would smudge its flat fields, and film tone and grading
     would pull its locked palette off. */
  const isGraded = !hasFoundation;
  const occlusion = hasAmbientOcclusion && isGraded ? <IndigoOcclusion key={PASS_KEYS.occlusion} /> : null;
  const grading = isGraded
    ? [
        <FilmTone key={PASS_KEYS.tone} />,
        <WarmGrade key={PASS_KEYS.grade} />,
        <GentleContrast key={PASS_KEYS.contrast} />,
      ]
    : [];
  /* Glow spreads far past what is drawn; on the see-through paper of a style trial it would ring the scene. */
  const glow = hasBloom && !hasPaperEdge ? <GildedGlow key={PASS_KEYS.glow} /> : null;
  const ramp = hasInkRamp && isGraded ? <DaluangInkRamp key={PASS_KEYS.ramp} /> : null;
  const passes = compact([
    occlusion,
    glow,
    /* Grade after the film tone: before it, a stronger saturation pushes vivid dyes below zero and AgX turns them
       black. */
    ...grading,
    ramp,
    <DaluangInk key={PASS_KEYS.ink} detail={inkDetail} />,
  ]);
  return (
    <EffectComposer multisampling={multisampling} enableNormalPass={hasCreaseLines}>
      {passes}
    </EffectComposer>
  );
}
