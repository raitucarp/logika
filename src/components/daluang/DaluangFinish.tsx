import React from "react";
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
import { DALUANG_COLORS } from "./palette";
import type { QualitySettings } from "./quality";

interface DaluangFinishProps {
  readonly settings: QualitySettings;
}

/** Contact shadows in indigo, never grey: where forms touch, the shade turns blue like nila dye. */
const SHADE_OCCLUSION = { aoRadius: 1.6, distanceFalloff: 1, intensity: 3.2, color: DALUANG_COLORS.nila } as const;
/** Only what is brighter than white glows: gilded playable pieces and light sources, nothing else. */
const GILDED_GLOW = { luminanceThreshold: 1, luminanceSmoothing: 0.2, intensity: 0.7, mipmapBlur: true } as const;
const WARM_GRADE = { saturation: 0.06, hue: 0 } as const;
const GENTLE_CONTRAST = { brightness: 0.01, contrast: 0.06 } as const;
const AGX = ToneMappingMode.AGX;
const PASS_KEYS = { occlusion: "occlusion", glow: "glow", grade: "grade", contrast: "contrast", tone: "tone" } as const;

const IndigoOcclusion = () => <N8AO {...SHADE_OCCLUSION} />;
const GildedGlow = () => <Bloom {...GILDED_GLOW} />;
const WarmGrade = () => <HueSaturation {...WARM_GRADE} />;
const GentleContrast = () => <BrightnessContrast {...GENTLE_CONTRAST} />;
const FilmTone = () => <ToneMapping mode={AGX} />;

/** The finishing passes of a scene, lighter on weaker devices: occlusion and glow drop out first. */
export function DaluangFinish({ settings: { hasAmbientOcclusion, hasBloom, multisampling } }: DaluangFinishProps) {
  const occlusion = hasAmbientOcclusion ? <IndigoOcclusion key={PASS_KEYS.occlusion} /> : null;
  const glow = hasBloom ? <GildedGlow key={PASS_KEYS.glow} /> : null;
  const passes = compact([
    occlusion,
    glow,
    <WarmGrade key={PASS_KEYS.grade} />,
    <GentleContrast key={PASS_KEYS.contrast} />,
    <FilmTone key={PASS_KEYS.tone} />,
  ]);
  return <EffectComposer multisampling={multisampling}>{passes}</EffectComposer>;
}
