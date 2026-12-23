import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree, type RootState } from "@react-three/fiber";
import { DoubleSide, LinearMipmapLinearFilter, MeshBasicMaterial, OrthographicCamera, WebGLRenderTarget } from "three";
import { FOOTPRINT_ON_UNIFORM, FOOTPRINT_REACH, FOOTPRINT_UNIFORM, WORLD_FLOOR_UNIFORM } from "./paper-edge";
import { ThreeSetup } from "./three-setup";

interface PaperFootprintProps {
  readonly isOn: boolean;
  /** The lowest height of this world, in metres: a harbour's sea floor, a garden's ground. */
  readonly floor: number;
}

/** Pixels across the picture of the footprint: 16 m in 256 px is about 6 cm a pixel, finer than any torn edge. */
const FOOTPRINT_PIXELS = 256;
/** Seconds between drawings: often enough to follow a boat at its mooring, rare enough to cost nothing. */
const REDRAW_SECONDS = 1;
const LOOKOUT_HEIGHT = 30;
const LOOKOUT_DEPTH = 60;
const NEAREST_DISTANCE = 0.1;
const DEFAULT_FLOOR = -0.02;

const createTarget = () =>
  new WebGLRenderTarget(FOOTPRINT_PIXELS, FOOTPRINT_PIXELS, {
    generateMipmaps: true,
    minFilter: LinearMipmapLinearFilter,
  });

/** Looks straight down on the world, with the far side (−z) at the top of the picture. */
const createLookout = () =>
  ThreeSetup.lookDown(
    new OrthographicCamera(
      -FOOTPRINT_REACH,
      FOOTPRINT_REACH,
      FOOTPRINT_REACH,
      -FOOTPRINT_REACH,
      NEAREST_DISTANCE,
      LOOKOUT_DEPTH
    ),
    LOOKOUT_HEIGHT
  );

/** Both sides: a ground laid as a plane turned face down must still mark the footprint. */
const createChalk = () => new MeshBasicMaterial({ color: "#ffffff", side: DoubleSide });

/**
 * Fondasi: draws, from above, where the world is (ground, water, boats, everything), so the paper edge can follow it
 * instead of cutting a square. Drawn in white on black into a small picture with mipmaps; surfaces read a coarse level
 * of it, which rounds every corner into a torn page.
 */
export function PaperFootprint({ isOn, floor }: PaperFootprintProps) {
  const { gl: renderer, scene } = useThree();
  const target = useMemo(() => createTarget(), []);
  const lookout = useMemo(() => createLookout(), []);
  const chalk = useMemo(() => createChalk(), []);
  const lastDrawn = useRef(-REDRAW_SECONDS);

  const release = () => () => {
    ThreeSetup.setUniform(FOOTPRINT_ON_UNIFORM, 0);
    ThreeSetup.setUniform(WORLD_FLOOR_UNIFORM, DEFAULT_FLOOR);
    target.dispose();
    chalk.dispose();
  };
  useEffect(release, [target, chalk]);

  /*
   * The uniforms are shared by every stage on a page, and each canvas renders right after its own frame callbacks: so
   * each stage puts its own footprint and floor in place every frame, just before it is drawn. A footprint drawn by
   * another canvas could not be read here.
   */
  const draw = ({ clock }: RootState) => {
    const now = clock.elapsedTime;
    ThreeSetup.setUniform(WORLD_FLOOR_UNIFORM, isOn ? floor : DEFAULT_FLOOR);
    if (!isOn) {
      ThreeSetup.setUniform(FOOTPRINT_ON_UNIFORM, 0);
      /* Drawn again at once when switched back on, never read stale. */
      lastDrawn.current = -REDRAW_SECONDS;
      return;
    }
    if (now - lastDrawn.current >= REDRAW_SECONDS) {
      lastDrawn.current = now;
      ThreeSetup.drawFromAbove(renderer, scene, lookout, target, chalk);
    }
    ThreeSetup.setTextureUniform(FOOTPRINT_UNIFORM, target.texture);
    ThreeSetup.setUniform(FOOTPRINT_ON_UNIFORM, 1);
  };
  useFrame(draw);
  return null;
}
