import * as THREE from "three";
import { constant, forEach, toPairs } from "lodash-es";
import { match } from "ts-pattern";
import { SCALE, placeTicks, yAt, yOf, type SasWindow } from "./cauchy-sasando-scale";
import { TAG_BACKGROUND, TAG_ROW, relabel, type SasRig } from "./cauchy-sasando-scene";
import type { SasKey } from "./cauchy-sasando-props";

/** One row of the tuning as plain numbers (for drawing only), and its tag texts. */
export interface SasRowView {
  readonly upper: number;
  readonly lower: number;
  readonly midpoint: number;
  /** f(0) − g(0) halved n times: the height the view is fitted to. */
  readonly span: number;
  readonly tags: { upper: string; lower: string; midpoint: string };
}

export interface SasView {
  readonly rows: SasRowView[];
  readonly step: number;
  readonly leastUpperBound: number;
  readonly hovered: SasKey | null;
  readonly picked: SasKey | null;
}

/** Seconds one step takes: the pointer slides to a_n, then the scale zooms in two times. */
const STEP_SECONDS = 1.5;
const GLOW = 0xffc23a;
const ease = (x: number) => {
  const progress = Math.min(1, Math.max(0, x));
  return progress * progress * (3 - 2 * progress);
};
const interpolate = (first: number, second: number, progress: number) => first + (second - first) * progress;
const windowOf = ({ upper, lower, span }: SasRowView): SasWindow => ({
  mid: (upper + lower) / 2,
  half: span / (2 * (TAG_ROW.upper - 0.5) * 2),
});

function setLeader(line: THREE.Line, x0: number, y0: number, x1: number, y1: number) {
  const { position } = line.geometry.attributes;
  position.setXYZ(0, x0, y0, 0.04);
  position.setXYZ(1, x1, y1, 0.04);
  position.needsUpdate = true;
}

/** Shows a mark at height y when it lies on the scale; hides it otherwise. */
const placeOn = (object: THREE.Object3D, y: number) => {
  object.position.y = y;
  object.visible = y >= SCALE.y0 - 0.02 && y <= SCALE.y1 + 0.02;
};

/** How strongly a part glows: pointed at, picked, or neither. */
const glowOf = (key: string, { hovered, picked }: SasView) => {
  const isPartKeyOfHovered = (partKey: string) => partKey === hovered;
  const isPartKeyOfPicked = (partKey: string) => partKey === picked;
  return match(key)
    .when(isPartKeyOfHovered, constant(0.55))
    .when(isPartKeyOfPicked, constant(0.32))
    .otherwise(constant(0));
};

/** One frame: start or finish a step, slide the pointers, zoom the scale, turn the peg, light what is pointed at. */
export function stepSasando(rig: SasRig | null, view: SasView, elapsed: number) {
  if (!rig || view.rows.length === 0) return;
  const deltaTime = Math.min(0.05, Math.max(0, elapsed - rig.last));
  rig.last = elapsed;
  const { animation } = rig;
  if (view.step !== animation.to)
    Object.assign(
      animation,
      view.step === animation.to + 1
        ? { from: animation.to, to: view.step, progress: 0 }
        : { from: view.step, to: view.step, progress: 1 }
    );
  animation.progress = Math.min(1, animation.progress + deltaTime / STEP_SECONDS);
  const fromRow = view.rows[Math.min(animation.from, view.rows.length - 1)];
  const toRow = view.rows[Math.min(animation.to, view.rows.length - 1)];
  const slide = ease(animation.progress / 0.5);
  const zoom = ease((animation.progress - 0.5) / 0.5);
  const startWindow = windowOf(fromRow);
  const endWindow = windowOf(toRow);
  const win = {
    mid: interpolate(startWindow.mid, endWindow.mid, zoom),
    half: startWindow.half * (endWindow.half / startWindow.half) ** zoom,
  };
  const isMoving = animation.from !== animation.to;
  const isLate = animation.progress >= 0.5;

  const { scale, tags, leaders } = rig;
  placeTicks(scale, win);
  const upperY = yOf(win, interpolate(fromRow.upper, toRow.upper, slide));
  const lowerY = yOf(win, interpolate(fromRow.lower, toRow.lower, slide));
  placeOn(scale.upper, upperY);
  placeOn(scale.lower, lowerY);
  const midpointFade = isMoving ? Math.max(1 - animation.progress / 0.15, (animation.progress - 0.8) / 0.2) : 1;
  placeOn(scale.midpoint, yOf(win, isMoving && !isLate ? fromRow.midpoint : toRow.midpoint));
  scale.midpointMaterial.opacity = Math.max(0, Math.min(1, midpointFade));
  tags.midpoint.material.opacity = scale.midpointMaterial.opacity;
  placeOn(scale.leastUpperBound, yOf(win, view.leastUpperBound));
  tags.leastUpperBound.visible = scale.leastUpperBound.visible;
  tags.leastUpperBound.position.y = scale.leastUpperBound.position.y;

  const now = isMoving && !isLate ? fromRow : toRow;
  relabel(tags.upper, now.tags.upper, TAG_BACKGROUND.upper);
  relabel(tags.lower, now.tags.lower, TAG_BACKGROUND.lower);
  relabel(tags.midpoint, (isMoving && !isLate ? fromRow : toRow).tags.midpoint, TAG_BACKGROUND.midpoint);
  const tip = SCALE.x + SCALE.width / 2 + 0.18;
  const from = tags.upper.position.x - 0.03;
  setLeader(leaders.upper, from, yAt(TAG_ROW.upper), tip, upperY);
  setLeader(leaders.lower, from, yAt(TAG_ROW.lower), tip, lowerY);
  setLeader(leaders.midpoint, from, yAt(TAG_ROW.midpoint), SCALE.x + SCALE.width / 2, scale.midpoint.position.y);
  leaders.midpoint.material.opacity = 0.8 * scale.midpointMaterial.opacity;
  const glowPart = ([key, materials]: [string, THREE.MeshStandardMaterial[]]) => {
    const on = glowOf(key, view);
    const glowMaterial = (material: THREE.MeshStandardMaterial) => {
      // Remember each material's own glow once, to return to it when the pointer leaves.
      const {
        base = { hex: material.emissive.getHex(), intensity: material.emissiveIntensity },
      }: { base?: { hex: number; intensity: number } } = material.userData;
      material.userData.base = base;
      material.emissive.setHex(on > 0 ? GLOW : base.hex);
      material.emissiveIntensity = on > 0 ? on : base.intensity;
    };
    forEach(materials, glowMaterial);
  };

  forEach(toPairs({ ...scale.glow, ...rig.sasando.glow }), glowPart);

  const turns = interpolate(animation.from, animation.to, slide);
  const goal = Math.PI * (1 - 2 ** -turns);
  rig.peg += (goal - rig.peg) * Math.min(1, deltaTime * 6);
  rig.sasando.peg.rotation.z = rig.peg;
  const beat = Math.min(1, interpolate(fromRow.span, toRow.span, slide) / Math.max(1e-12, view.rows[0].span));
  const { active } = rig.sasando;
  const { baseX = 0 }: { baseX?: number } = active.userData;
  active.position.x = baseX + Math.sin(elapsed * 46) * 0.012 * beat;
}
