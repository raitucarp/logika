import React, { useMemo } from "react";
import { useFrame, type RootState } from "@react-three/fiber";
import CustomShaderMaterial from "three-custom-shader-material";
import { MeshPhysicalMaterial, type MeshPhysicalMaterialParameters } from "three";
import { INK_PATCHES, INK_VERTEX_SHADER } from "./ink-shading";
import { ThreeSetup, type NumberUniform } from "./three-setup";
import { useDaluangMaps, type DaluangTexture } from "./useDaluangMaps";

/** The look of a surface, as three's physical material takes it (sheen and clearcoat switch on only where used). */
type StandardLook = MeshPhysicalMaterialParameters;
type TextureSurface = ReturnType<typeof useDaluangMaps>;

interface DaluangPaintProps {
  /** Colour, roughness, metalness and glow from DALUANG_MATERIALS. */
  readonly look: StandardLook;
  /** How far the surface sways in the wind, per metre above its foot; leave it out for anything that stands still. */
  readonly wind?: number;
}

interface DaluangSurfaceProps extends DaluangPaintProps {
  readonly texture: DaluangTexture;
  readonly repeat?: number;
  /** Multiplies the painted colour, to calm or warm a texture in one scene. */
  readonly tint?: string;
}

interface InkMaterialProps {
  readonly look: StandardLook;
  readonly wind: number;
  readonly surface?: TextureSurface;
}

/** A type, not an interface, so it fits the indexed uniform map the shader material expects. */
type InkUniforms = {
  windStrength: NumberUniform;
  windTime: NumberUniform;
};

const STILL = 0;
const createUniforms = (wind: number): InkUniforms => ({ windStrength: { value: wind }, windTime: { value: 0 } });

/** Keeps the wind moving: the time is the clock of the scene, shared by every swaying surface. */
function useWindClock(uniforms: InkUniforms, wind: number) {
  const advance = ({ clock }: RootState) => {
    if (wind === STILL) return;
    ThreeSetup.setUniform(uniforms.windTime, clock.elapsedTime);
  };
  useFrame(advance);
}

/** Three's standard material drawn in Tinta Daluang: sunlight in brushed bands, shade leaning nila, wind. */
function InkMaterial({ look, wind, surface }: InkMaterialProps) {
  const uniforms = useMemo(() => createUniforms(wind), [wind]);
  useWindClock(uniforms, wind);
  return (
    <CustomShaderMaterial
      baseMaterial={MeshPhysicalMaterial}
      vertexShader={INK_VERTEX_SHADER}
      patchMap={INK_PATCHES}
      uniforms={uniforms}
      {...look}
      {...surface}
    />
  );
}

/** A painted Realisme Daluang surface: colour, carving depth and wear from one texture set. */
export function DaluangSurface({ look, texture, repeat, tint, wind = STILL }: DaluangSurfaceProps) {
  const surface = useDaluangMaps(texture, repeat, tint);
  return <InkMaterial look={look} wind={wind} surface={surface} />;
}

/** A plain surface in one colour, for glazed clay, plaster and other things without a painted texture. */
export const DaluangPaint = ({ look, wind = STILL }: DaluangPaintProps) => <InkMaterial look={look} wind={wind} />;
