import React, { useMemo } from "react";
import { useFrame, type RootState } from "@react-three/fiber";
import CustomShaderMaterial from "three-custom-shader-material";
import { MeshPhysicalMaterial, type MeshPhysicalMaterialParameters } from "three";
import { INK_PATCHES, INK_VERTEX_SHADER } from "./ink-shading";
import { ThreeSetup, type NumberUniform } from "./three-setup";
import type { useDaluangMaps } from "./useDaluangMaps";
import type { VariantUniforms } from "./useVariantMaps";
import { VARIANT_FRAGMENT_SHADER, VARIANT_PATCHES } from "./variant-shading";
import { NILA_SHADE_UNIFORM } from "./nila-shade";
import { FLAT_WASH_UNIFORM } from "./flat-wash";
import { INK_SEEP_UNIFORM, PAPER_EDGE_UNIFORM } from "./paper-edge";
import { useStageMotion } from "./stage-motion";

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
}

/** A type, not an interface, so it fits the indexed uniform map the shader material expects. */
type InkUniforms = {
  windStrength: NumberUniform;
  windTime: NumberUniform;
  daluangPaperEdge: NumberUniform;
  daluangSeep: NumberUniform;
  daluangNilaShade: NumberUniform;
  daluangFlatWash: NumberUniform;
};

/** Every surface shares the paper-edge and nila-shade switches, so a style trial turns them on everywhere at once. */
const createUniforms = (wind: number): InkUniforms => ({
  windStrength: { value: wind },
  windTime: { value: 0 },
  daluangPaperEdge: PAPER_EDGE_UNIFORM,
  daluangSeep: INK_SEEP_UNIFORM,
  daluangNilaShade: NILA_SHADE_UNIFORM,
  daluangFlatWash: FLAT_WASH_UNIFORM,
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
export function InkMaterial({ look, wind, surface, variants }: InkMaterialProps) {
  const windUniforms = useMemo(() => createUniforms(wind), [wind]);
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
