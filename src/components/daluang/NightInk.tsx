import { useRef } from "react";
import { useFrame, useThree, type RootState } from "@react-three/fiber";
import { forEach, take } from "lodash-es";
import { Vector3, type Object3D, type PointLight, type Scene } from "three";
import { LANTERN_COUNT_UNIFORM, LANTERN_UNIFORM, MOST_LANTERNS, NIGHT_UNIFORM } from "./foundation-night";
import { useNightFade } from "./night-fade";
import { ThreeSetup } from "./three-setup";

/** A light that names no reach of its own lights a pool this wide, in metres. */
const DEFAULT_REACH = 3;
/** The pool is a little narrower than the light's reach, so it stays a pool and does not wash the whole yard. */
const POOL_SHARE = 0.8;
/** Lights are looked for again this often, in seconds, for scenes whose lanterns load late. */
const SEARCH_SECONDS = 1;

/** The lantern uniforms are written in this one class. */
class LanternPlacer {
  static lightsOf(scene: Scene): Object3D[] {
    return take(scene.getObjectsByProperty("isPointLight", true), MOST_LANTERNS);
  }

  static place(lights: readonly Object3D[]): void {
    const where = new Vector3();
    const placeOne = (light: Object3D, index: number) => {
      const { distance, userData } = light as PointLight;
      /* A fire's reach goes in negative, so the shader tints its pool soga instead of oker. */
      const sign = userData.fire ? -1 : 1;
      light.getWorldPosition(where);
      LANTERN_UNIFORM.value[index].set(where.x, where.y, where.z, sign * (distance || DEFAULT_REACH) * POOL_SHARE);
    };
    forEach(lights, placeOne);
    ThreeSetup.setUniform(LANTERN_COUNT_UNIFORM, lights.length);
  }
}

/**
 * Hands the foundation's night ink this canvas's night and lanterns, every frame: the uniforms are shared by every
 * canvas on the page, and each canvas renders right after its own frame callbacks.
 */
export function NightInk() {
  const night = useNightFade();
  const { scene } = useThree();
  const lights = useRef<Object3D[]>([]);
  const lastSearch = useRef(-SEARCH_SECONDS);
  const paint = ({ clock }: RootState) => {
    const seconds = clock.elapsedTime;
    if (seconds - lastSearch.current >= SEARCH_SECONDS) {
      lastSearch.current = seconds;
      lights.current = LanternPlacer.lightsOf(scene);
    }
    LanternPlacer.place(lights.current);
    ThreeSetup.setUniform(NIGHT_UNIFORM, night.current ?? 0);
  };
  useFrame(paint);
  return null;
}
