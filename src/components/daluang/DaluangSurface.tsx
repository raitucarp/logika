import React, { Suspense } from "react";
import { head } from "lodash-es";
import { InkMaterial, STILL, type StandardLook } from "./InkMaterial";
import { averageColourOf, useTextureDetail, type TextureDetail } from "./texture-detail";
import { variantsOf, type ScatteredFamily } from "./texture-families";
import { treatmentOf } from "./texture-treatment";
import { useDaluangMaps, type DaluangTexture } from "./useDaluangMaps";
import { useVariantMaps } from "./useVariantMaps";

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

interface DetailProps {
  readonly detail: TextureDetail;
}

type TexturedSurfaceProps = DaluangSurfaceProps & DetailProps;
type ScatteredSurfaceProps = DaluangScatteredSurfaceProps & DetailProps;

const SMALL: TextureDetail = "small";
const FULL: TextureDetail = "full";

/** One texture set at one detail; suspends until its maps have loaded. */
function TexturedSurface({ look, texture, repeat, tint, wind = STILL, detail }: TexturedSurfaceProps) {
  const surface = useDaluangMaps(texture, repeat, tint, detail);
  const treatment = treatmentOf(texture);
  return <InkMaterial look={look} wind={wind} surface={surface} treatment={treatment} />;
}

/** One family's stacked variants at one detail; suspends until every variant has loaded. */
function ScatteredSurface({ look, family, repeat, tint, wind = STILL, detail }: ScatteredSurfaceProps) {
  const { surface, uniforms } = useVariantMaps(family, repeat, tint, detail);
  return <InkMaterial look={look} wind={wind} surface={surface} variants={uniforms} />;
}

interface StagedProps {
  /** The surface in a texture's average colour, shown while nothing of the texture has arrived. */
  readonly plain: React.ReactNode;
  readonly small: React.ReactNode;
  readonly full: React.ReactNode;
}

/**
 * Shows a surface at once and sharpens it as its maps arrive: first the texture's average colour, then the light
 * copy, then the full maps once the stage hands out full detail (see TextureSharpening, which switches in a
 * transition, so the light copy stays on screen meanwhile). The scene never waits for a texture to show.
 */
function StagedSurface({ plain, small, full }: StagedProps) {
  const isFullDetail = useTextureDetail() === "full";
  const sharpest = isFullDetail ? full : small;
  return <Suspense fallback={plain}>{sharpest}</Suspense>;
}

const paintedIn = (look: StandardLook, texture: string): StandardLook => ({
  ...look,
  color: averageColourOf(texture) ?? look.color,
});

/** A painted Realisme Daluang surface: colour, carving depth and wear from one texture set. */
export function DaluangSurface(props: DaluangSurfaceProps) {
  const { look, texture, wind = STILL } = props;
  const plainLook = paintedIn(look, texture);
  /* The plain copy is treated as the texture will be, so a zinc roof is grey from the first frame, not blue. */
  const treatment = treatmentOf(texture);
  const plain = <InkMaterial look={plainLook} wind={wind} treatment={treatment} />;
  const small = <TexturedSurface {...props} detail={SMALL} />;
  const full = <TexturedSurface {...props} detail={FULL} />;
  return <StagedSurface plain={plain} small={small} full={full} />;
}

/** A painted surface whose family's variants scatter in patches: earth, stone and sand that never tile in a grid. */
export function DaluangScatteredSurface(props: DaluangScatteredSurfaceProps) {
  const { look, family, wind = STILL } = props;
  const plainLook = paintedIn(look, head(variantsOf(family)) ?? family);
  const plain = <InkMaterial look={plainLook} wind={wind} />;
  const small = <ScatteredSurface {...props} detail={SMALL} />;
  const full = <ScatteredSurface {...props} detail={FULL} />;
  return <StagedSurface plain={plain} small={small} full={full} />;
}

/** A plain surface in one colour, for glazed clay, plaster and other things without a painted texture. */
export const DaluangPaint = ({ look, wind = STILL }: DaluangPaintProps) => <InkMaterial look={look} wind={wind} />;
