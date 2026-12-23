import React, { useMemo } from "react";
import { constant, map, take, times } from "lodash-es";
import { useFrame, type RootState } from "@react-three/fiber";
import CustomShaderMaterial from "three-custom-shader-material";
import { Color, MeshPhysicalMaterial, Vector2, Vector3 } from "three";
import { FLAT_WASH_UNIFORM } from "@/components/daluang/flat-wash";
import { INK_PATCHES } from "@/components/daluang/ink-shading";
import { NILA_SHADE_UNIFORM } from "@/components/daluang/nila-shade";
import { useNightFade } from "@/components/daluang/night-fade";
import { INK_SEEP_UNIFORM, PAPER_EDGE_UNIFORM } from "@/components/daluang/paper-edge";
import { RECEIVES_SHADOW } from "@/components/daluang/shadows";
import { useStageMotion } from "@/components/daluang/stage-motion";
import { ThreeSetup } from "@/components/daluang/three-setup";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import { spanMiddle, spanWidth, type HarbourLayout } from "./harbour-layout";
import { MOST_LANTERNS, WATER_FRAGMENT_SHADER, WATER_VERTEX_SHADER } from "./water-shading";

interface HarbourWaterProps {
  readonly layout: HarbourLayout;
  /** Lanterns over the water, whose glints it shows at night. */
  readonly lanterns: readonly Place[];
}

/**
 * The sea's surface lies over the top of its block (at -0.38) by more than the deepest trough (about 1 cm): where the
 * waves dipped into it, the block's pale top showed through as round drifting stains.
 */
const SURFACE = { y: -0.366, z: 1.25, depth: 3.5 } as const;
const LEVEL: Place = [-Math.PI / 2, 0, 0];
/** Enough rows of vertices for the waves to show in the light, few enough for a phone. */
const SEGMENTS = { across: 64, deep: 32 } as const;
const WATER_COLOR = "#2f6478";
const RIPPLE_COLOR = "#d9e2da";
/** Matte enough that the sky never pools on it in pale blotches; the ripples and the night glints carry the light. */
const LOOK = { roughness: 0.6, metalness: 0, envMapIntensity: 0.25 } as const;
/** The moon's streak falls on open water in front of the pier, a little right of its middle. */
const MOON_SPOT = { aside: 1.4, z: 2.3 } as const;
const UNUSED_GLINT = new Vector3(0, 0, -100);

/**
 * Where a lantern's glint shows on the water, for the site's isometric camera: the lantern mirrored in the surface,
 * slid toward the viewer by its height, since the camera looks down along (−1, −1, −1).
 */
const glintOf = ([x, y, z]: Place) => {
  const height = y - SURFACE.y;
  return new Vector3(x + height, height, z + height);
};

/**
 * The harbour's water: waves, drifting ink ripples, and at night the moon and the lanterns shining in it. It shares
 * the style switches of every inked surface (paper edge, seep, nila shade, flat wash).
 */
export function HarbourWater({ layout, lanterns }: HarbourWaterProps) {
  const { ground } = layout;
  const isMoving = useStageMotion();
  const night = useNightFade();
  const uniforms = useMemo(() => {
    const glints = map(take(lanterns, MOST_LANTERNS), glintOf);
    const padding = times(MOST_LANTERNS - glints.length, constant(UNUSED_GLINT));
    return {
      waterTime: { value: 0 },
      nightAmount: { value: 0 },
      waterColor: { value: new Color(WATER_COLOR) },
      rippleColor: { value: new Color(RIPPLE_COLOR) },
      moonSpot: { value: new Vector2(spanMiddle(ground) + MOON_SPOT.aside, MOON_SPOT.z) },
      lanternGlints: { value: [...glints, ...padding] },
      lanternCount: { value: glints.length },
      daluangPaperEdge: PAPER_EDGE_UNIFORM,
      daluangSeep: INK_SEEP_UNIFORM,
      daluangNilaShade: NILA_SHADE_UNIFORM,
      daluangFlatWash: FLAT_WASH_UNIFORM,
    };
  }, [ground, lanterns]);
  const flow = ({ clock }: RootState) => {
    if (isMoving) ThreeSetup.setUniform(uniforms.waterTime, clock.elapsedTime);
    ThreeSetup.setUniform(uniforms.nightAmount, night.current ?? 0);
  };
  useFrame(flow);
  const size: [number, number, number, number] = [spanWidth(ground), SURFACE.depth, SEGMENTS.across, SEGMENTS.deep];
  const place: Place = [spanMiddle(ground), SURFACE.y, SURFACE.z];
  return (
    <mesh position={place} rotation={LEVEL} {...RECEIVES_SHADOW}>
      <planeGeometry args={size} />
      <CustomShaderMaterial
        baseMaterial={MeshPhysicalMaterial}
        vertexShader={WATER_VERTEX_SHADER}
        fragmentShader={WATER_FRAGMENT_SHADER}
        patchMap={INK_PATCHES}
        uniforms={uniforms}
        {...LOOK}
      />
    </mesh>
  );
}
