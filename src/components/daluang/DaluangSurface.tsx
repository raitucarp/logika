import React, { useMemo } from "react";
import { useFrame, type RootState } from "@react-three/fiber";
import CustomShaderMaterial from "three-custom-shader-material";
import { MeshPhysicalMaterial, type MeshPhysicalMaterialParameters } from "three";
import { INK_PATCHES, INK_VERTEX_SHADER } from "./ink-shading";
import type { ScatteredFamily } from "./texture-families";
import { ThreeSetup, type NumberUniform } from "./three-setup";
import { useDaluangMaps, type DaluangTexture } from "./useDaluangMaps";
import { useVariantMaps, type VariantUniforms } from "./useVariantMaps";
import { VARIANT_FRAGMENT_SHADER, VARIANT_PATCHES } from "./variant-shading";
import { NILA_SHADE_UNIFORM } from "./nila-shade";
import { FLAT_WASH_UNIFORM } from "./flat-wash";
import { INK_SEEP_UNIFORM, PAPER_EDGE_UNIFORM } from "./paper-edge";
import { useStageMotion } from "./stage-motion";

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

interface DaluangScatteredSurfaceProps extends DaluangPaintProps {
  /** A family whose variants scatter over the surface in patches, so its tile never repeats in a grid. */
  readonly family: ScatteredFamily;
  readonly repeat?: number;
  readonly tint?: string;
}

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

const STILL = 0;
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
function InkMaterial({ look, wind, surface, variants }: InkMaterialProps) {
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

/** A painted Realisme Daluang surface: colour, carving depth and wear from one texture set. */
export function DaluangSurface({ look, texture, repeat, tint, wind = STILL }: DaluangSurfaceProps) {
  const surface = useDaluangMaps(texture, repeat, tint);
  return <InkMaterial look={look} wind={wind} surface={surface} />;
}

/** A painted surface whose family's variants scatter in patches: earth, stone and sand that never tile in a grid. */
export function DaluangScatteredSurface({ look, family, repeat, tint, wind = STILL }: DaluangScatteredSurfaceProps) {
  const { surface, uniforms } = useVariantMaps(family, repeat, tint);
  return <InkMaterial look={look} wind={wind} surface={surface} variants={uniforms} />;
}

/** A plain surface in one colour, for glazed clay, plaster and other things without a painted texture. */
export const DaluangPaint = ({ look, wind = STILL }: DaluangPaintProps) => <InkMaterial look={look} wind={wind} />;
