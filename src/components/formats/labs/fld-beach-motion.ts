import * as THREE from "three";
import { forEach } from "lodash-es";
import { CLOTH, CLOTH_LOW, FLAG_TONES, waveCloth, type FlagTone } from "./fld-beach-flags";
import type { BeachRig } from "./fld-beach-scene";

/** What the beach shows this frame: each flag's tone, which inspection is running, the picked and hovered flags. */
export interface BeachView {
  tones: FlagTone[];
  run: number;
  picked: number | null;
  hovered: number | null;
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
  forEach(rig.flags, (f, i) => {
    const tone = view.tones[i] ?? "idle";
    const up = tone !== "idle" && since > FIRST + i * STAGGER;
    f.raise = ease(f.raise, up ? 1 : 0);
    const top = f.pole - 0.14;
    f.cloth.position.y = CLOTH_LOW + (top - CLOTH_LOW) * f.raise;
    const shown: FlagTone = f.raise > 0.85 ? tone : "idle";
    f.clothMat.color.lerp(TARGET.setHex(CLOTH[shown]), 0.15);
    forEach(FLAG_TONES, (t) => {
      f.tags[t].visible = t === shown;
    });
    const hovered = view.hovered === i;
    const picked = view.picked === i;
    f.glow = ease(f.glow, picked ? 1 : hovered ? 0.75 : 0);
    (f.ring.material as { opacity: number }).opacity = f.glow;
    f.clothMat.emissiveIntensity = hovered ? 0.18 : 0;
    f.cloth.scale.setScalar(ease(f.cloth.scale.x, hovered || picked ? 1.15 : 1));
    waveCloth(f, elapsed, i * 0.7);
  });
}
