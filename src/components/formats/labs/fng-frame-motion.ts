import * as THREE from "three";
import { find, forEach } from "lodash-es";
import { match } from "ts-pattern";
import type { FrameRig } from "./fng-frame-scene";

export interface FrameView {
  /** Keys `x>y` of the waxed cells. */
  readonly dots: Set<string>;
  /** Is the lamp behind the cloth on? */
  readonly isLightOn: boolean;
  /** The cell last waxed or lifted (the canting hovers there). */
  readonly focus: string | null;
  /** Dots per column. */
  readonly counts: Record<string, number>;
}

const EASE = 0.14;
const DIP_SECONDS = 0.55;
const TAG = { one: 0x2bb3a3, none: 0xe0603f, many: 0xe6be5c };

const tagColor = (n: number) =>
  match(n)
    .with(0, () => TAG.none)
    .with(1, () => TAG.one)
    .otherwise(() => TAG.many);

const rest = new THREE.Vector3();
const aim = new THREE.Vector3();

/** One frame of the batik frame: dots swell or melt away, the lamp fades, column tags light up, the canting follows. */
export function stepFrame(rig: FrameRig | null, view: FrameView, elapsed: number) {
  if (!rig) return;
  forEach(rig.cells, (c) => {
    c.s += ((view.dots.has(c.key) ? 1 : 0) - c.s) * EASE;
    c.dot.scale.setScalar(Math.max(0.001, c.s));
  });

  rig.glow += ((view.isLightOn ? 1 : 0) - rig.glow) * 0.08;
  rig.clothMat.emissiveIntensity = 0.32 * rig.glow;
  rig.waxMat.emissiveIntensity = 1.2 * rig.glow;
  rig.lamp.intensity = 5 * rig.glow;
  rig.bulbMat.emissiveIntensity = 0.1 + 1.6 * rig.glow;

  forEach(rig.columns, (col) => {
    col.s += ((view.isLightOn ? 1 : 0) - col.s) * EASE;
    col.tag.scale.setScalar(Math.max(0.001, col.s));
    const color = tagColor(view.counts[col.x] ?? 0);
    col.mat.color.setHex(color);
    col.mat.emissive.setHex(color);
  });

  if (view.focus !== rig.lastFocus) {
    rig.lastFocus = view.focus;
    rig.dipAt = elapsed;
  }
  const cell = find(rig.cells, { key: view.focus ?? "" });
  rest.set(rig.width / 2 + 0.55, 0.6, 0.9);
  const target = cell ? aim.copy(cell.dot.position).add(new THREE.Vector3(0, 0.12, 0.18)) : rest;
  rig.canting.position.lerp(target, 0.1);
  const t = (elapsed - rig.dipAt) / DIP_SECONDS;
  rig.canting.position.y -= t >= 0 && t <= 1 ? Math.sin(Math.PI * t) * 0.012 : 0;
}
