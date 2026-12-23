import React, { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Color, DirectionalLight, Fog, HemisphereLight, PointLight, type Object3D, type Scene } from "three";
import { NightInk } from "./NightInk";
import { useNightFade } from "./night-fade";
import { PaperMoon } from "./PaperMoon";
import { DALUANG_COLORS } from "./palette";

/** The colours of a Realisme Daluang night: indigo paper for the sky, cold moonlight, a deep nila ground. */
const NIGHT = {
  paper: new Color("#1b2236"),
  moon: new Color("#a9bcf0"),
  sky: new Color("#3b4c7c"),
  ground: new Color("#111726"),
} as const;
/** How much of its daylight each kind of light keeps at full night. */
const KEPT = { sun: 0.38, other: 0.12, sky: 0.4 } as const;
const PAPER = new Color(DALUANG_COLORS.paper);
const UNSET = -1;

interface DayValues {
  readonly color: Color;
  readonly intensity: number;
  readonly ground?: Color;
}

const interpolate = (from: number, to: number, amount: number) => from + (to - from) * amount;

/** Night is painted by writing to three's own lights and sky; those writes live in this one class. */
class NightPainter {
  /** What a light looked like by day, noted the first time night touches it. */
  static dayOf(light: DirectionalLight | HemisphereLight): DayValues {
    const known: DayValues | undefined = light.userData.day;
    if (known) return known;
    const ground = light instanceof HemisphereLight ? light.groundColor.clone() : undefined;
    const day = { color: light.color.clone(), intensity: light.intensity, ground };
    light.userData.day = day;
    return day;
  }

  static darken(object: Object3D, night: number): void {
    if (object instanceof PointLight && object.userData.lantern !== undefined) {
      object.intensity = object.userData.lantern * night;
      return;
    }
    if (object instanceof HemisphereLight) {
      const { color, intensity, ground } = NightPainter.dayOf(object);
      object.color.lerpColors(color, NIGHT.sky, night);
      if (ground) object.groundColor.lerpColors(ground, NIGHT.ground, night);
      object.intensity = interpolate(intensity, intensity * KEPT.sky, night);
      return;
    }
    if (object instanceof DirectionalLight) {
      const { color, intensity } = NightPainter.dayOf(object);
      const kept = object.castShadow ? KEPT.sun : KEPT.other;
      object.color.lerpColors(color, object.castShadow ? NIGHT.moon : NIGHT.sky, night);
      object.intensity = interpolate(intensity, intensity * kept, night);
    }
  }

  static darkenSky(scene: Scene, night: number): void {
    if (scene.background instanceof Color) scene.background.lerpColors(PAPER, NIGHT.paper, night);
    if (scene.fog instanceof Fog) scene.fog.color.lerpColors(PAPER, NIGHT.paper, night);
  }
}

/**
 * Turns the stage to night when the page is in dark mode: the sun becomes moonlight, the paper sky goes indigo and any
 * lantern lights up. Only light values change, never the number of lights, so no paint has to be rebuilt; between
 * switches it does nothing at all.
 */
function NightLights() {
  const night = useNightFade();
  const { scene } = useThree();
  const shown = useRef(UNSET);
  const lightsSeen = useRef(0);
  const apply = () => {
    const amount = night.current ?? 0;
    const lightCount = scene.children.length;
    if (amount === shown.current && lightCount === lightsSeen.current) return;
    shown.current = amount;
    lightsSeen.current = lightCount;
    const darkenThis = (object: Object3D) => NightPainter.darken(object, amount);
    scene.traverse(darkenThis);
    NightPainter.darkenSky(scene, amount);
  };
  useFrame(apply);
  return null;
}

/** Night on the stage: three's lights dimmed, the foundation's night ink, and its paper moon. */
export const DaluangNight = () => (
  <>
    <NightLights />
    <NightInk />
    <PaperMoon />
  </>
);
