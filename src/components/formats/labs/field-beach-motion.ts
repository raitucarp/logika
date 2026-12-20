import * as THREE from "three";
import { constant, forEach } from "lodash-es";
import { match } from "ts-pattern";
import { CLOTH, CLOTH_LOW, FLAG_TONES, waveCloth, type FlagTone } from "./field-beach-flags";
import type { BeachRig } from "./field-beach-scene";
import type { FlagRig } from "./field-beach-flags";

/** What the beach shows this frame: each flag's tone, which inspection is running, the picked and hovered flags. */
export interface BeachView {
  readonly tones: FlagTone[];
  readonly run: number;
  readonly picked: number | null;
  readonly hovered: number | null;
}

const EASE = 0.12;
const ease = (from: number, to: number) => from + (to - from) * EASE;
/** A new inspection first lowers every flag, then raises them one by one along the row. */
const FIRST = 0.45;
const STAGGER = 0.2;
const TARGET = new THREE.Color();

/**
 * One frame of the beach: flags run up their poles in turn after each new inspection, their cloth turning to its
 * verdict's colour as it rises; tags switch to the verdict once a flag is up; the hovered flag lifts and glows;
 * the picked flag keeps a gold ring on the sand.
 */
export function stepBeach(rig: BeachRig | null, view: BeachView, elapsed: number) {
  if (!rig) return;
  if (rig.run !== view.run) {
    rig.run = view.run;
    rig.runAt = elapsed;
  }
  const since = elapsed - rig.runAt;
  const raiseFlag = (flag: FlagRig, index: number) => {
    const tone = view.tones[index] ?? "idle";
    const isUp = tone !== "idle" && since > FIRST + index * STAGGER;
    flag.raise = ease(flag.raise, isUp ? 1 : 0);
    const top = flag.pole - 0.14;
    flag.cloth.position.y = CLOTH_LOW + (top - CLOTH_LOW) * flag.raise;
    const shown: FlagTone = flag.raise > 0.85 ? tone : "idle";
    flag.clothMaterial.color.lerp(TARGET.setHex(CLOTH[shown]), 0.15);
    const setVisible = (flagTone: FlagTone) => {
      flag.tags[flagTone].visible = flagTone === shown;
    };
    forEach(FLAG_TONES, setVisible);
    const isHovered = view.hovered === index;
    const isPicked = view.picked === index;
    const glowGoal = match({ isPicked, isHovered })
      .with({ isPicked: true }, constant(1))
      .with({ isHovered: true }, constant(0.75))
      .otherwise(constant(0));
    flag.glow = ease(flag.glow, glowGoal);
    flag.ring.material.opacity = flag.glow;
    flag.clothMaterial.emissiveIntensity = isHovered ? 0.18 : 0;
    flag.cloth.scale.setScalar(ease(flag.cloth.scale.x, isHovered || isPicked ? 1.15 : 1));
    waveCloth(flag, elapsed, index * 0.7);
  };
  forEach(rig.flags, raiseFlag);
}
