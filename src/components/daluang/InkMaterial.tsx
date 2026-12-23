import React, { useMemo } from "react";
import { useFrame, type RootState } from "@react-three/fiber";
import CustomShaderMaterial from "three-custom-shader-material";
import { MeshPhysicalMaterial, type MeshPhysicalMaterialParameters } from "three";
import { INK_PATCHES, INK_VERTEX_SHADER } from "./ink-shading";
import { ThreeSetup, type NumberUniform } from "./three-setup";
import type { useDaluangMaps } from "./useDaluangMaps";
import type { VariantUniforms } from "./useVariantMaps";
import { VARIANT_FRAGMENT_SHADER, VARIANT_PATCHES } from "./variant-shading";
import { SHARED_INK_UNIFORMS } from "./shared-uniforms";
import { useStageMotion } from "./stage-motion";
import type { TextureTreatment } from "./texture-treatment";

/** The look of a surface, as three's physical material takes it (sheen and clearcoat switch on only where used). */
export type StandardLook = MeshPhysicalMaterialParameters;
type TextureSurface = ReturnType<typeof useDaluangMaps>;

export const STILL = 0;

interface InkMaterialProps {
  readonly look: StandardLook;
  readonly wind: number;
  readonly surface?: TextureSurface;
  /** The stacked variants of a family; leave it out for a surface with one texture or none. */
  readonly variants?: VariantUniforms;
  /** How the foundation reuses this surface's texture; flat when left out. */
  readonly treatment?: TextureTreatment;
}

/** A type, not an interface, so it fits the indexed uniform map the shader material expects. */
type InkUniforms = typeof SHARED_INK_UNIFORMS & {
  windStrength: NumberUniform;
  windTime: NumberUniform;
  daluangTextureGrain: NumberUniform;
  daluangGrey: NumberUniform;
  daluangMotif: NumberUniform;
  daluangThin: NumberUniform;
};

const FLAT_TREATMENT: TextureTreatment = { grain: 0, grey: 0, motif: 0, thin: 0 };

/** Every surface shares the pillar switches, so a style trial turns them on everywhere at once. */
const createUniforms = (wind: number, { grain, grey, motif, thin }: TextureTreatment): InkUniforms => ({
  windStrength: { value: wind },
  windTime: { value: 0 },
  daluangTextureGrain: { value: grain },
  daluangGrey: { value: grey },
  daluangMotif: { value: motif },
  daluangThin: { value: thin },
  ...SHARED_INK_UNIFORMS,
});

/** Keeps the wind moving: the time is the clock of the scene, shared by every swaying surface. */
function useWindClock(uniforms: InkUniforms, wind: number) {
  const isMoving = useStageMotion();
  const advance = ({ clock }: RootState) => {
    if (wind === STILL || !isMoving) return;
    ThreeSetup.setUniform(uniforms.windTime, clock.elapsedTime);
  };
  useFrame(advance);
}

const INK_AND_VARIANT_PATCHES = { ...INK_PATCHES, ...VARIANT_PATCHES };

/** Three's standard material drawn in Tinta Daluang: sunlight in brushed bands, shade leaning nila, wind. */
export function InkMaterial({ look, wind, surface, variants, treatment = FLAT_TREATMENT }: InkMaterialProps) {
  const windUniforms = useMemo(() => createUniforms(wind, treatment), [wind, treatment]);
  useWindClock(windUniforms, wind);
  const uniforms = useMemo(() => ({ ...windUniforms, ...variants }), [windUniforms, variants]);
  const fragmentShader = variants ? VARIANT_FRAGMENT_SHADER : undefined;
  const patchMap = variants ? INK_AND_VARIANT_PATCHES : INK_PATCHES;
  return (
    <CustomShaderMaterial
      baseMaterial={MeshPhysicalMaterial}
      vertexShader={INK_VERTEX_SHADER}
      fragmentShader={fragmentShader}
      patchMap={patchMap}
      uniforms={uniforms}
      {...look}
      {...surface}
    />
  );
}
