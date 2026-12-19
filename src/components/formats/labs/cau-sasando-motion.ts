import * as THREE from "three";
import { forEach, toPairs } from "lodash-es";
import { match } from "ts-pattern";
import { SCALE, placeTicks, yAt, yOf, type SasWindow } from "./cau-sasando-scale";
import { TAG_BG, TAG_ROW, relabel, type SasRig } from "./cau-sasando-scene";
import type { SasKey } from "./cau-sasando-props";

/** One row of the tuning as plain numbers (for drawing only), and its tag texts. */
export interface SasRowView {
  readonly f: number;
  readonly g: number;
  readonly a: number;
  /** f(0) − g(0) halved n times: the height the view is fitted to. */
  readonly span: number;
  readonly tags: { f: string; g: string; a: string };
}

export interface SasView {
  readonly rows: SasRowView[];
  readonly n: number;
  readonly lub: number;
  readonly hovered: SasKey | null;
  readonly picked: SasKey | null;
}

/** Seconds one step takes: the pointer slides to a_n, then the scale zooms in two times. */
const STEP_S = 1.5;
const GLOW = 0xffc23a;
const ease = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const windowOf = ({ f, g, span }: SasRowView): SasWindow => ({ mid: (f + g) / 2, half: span / (2 * (TAG_ROW.f - 0.5) * 2) });

function setLeader(line: THREE.Line, x0: number, y0: number, x1: number, y1: number) {
  const { position } = line.geometry.attributes;
  position.setXYZ(0, x0, y0, 0.04);
  position.setXYZ(1, x1, y1, 0.04);
  position.needsUpdate = true;
}

/** Shows a mark at height y when it lies on the scale; hides it otherwise. */
const placeOn = (o: THREE.Object3D, y: number) => {
  o.position.y = y;
  o.visible = y >= SCALE.y0 - 0.02 && y <= SCALE.y1 + 0.02;
};

/** How strongly a part glows: pointed at, picked, or neither. */
const glowOf = (key: string, { hovered, picked }: SasView) =>
  match(key)
    .when((k) => k === hovered, () => 0.55)
    .when((k) => k === picked, () => 0.32)
    .otherwise(() => 0);

/** One frame: start or finish a step, slide the pointers, zoom the scale, turn the peg, light what is pointed at. */
export function stepSasando(rig: SasRig | null, view: SasView, elapsed: number) {
  if (!rig || view.rows.length === 0) return;
  const dt = Math.min(0.05, Math.max(0, elapsed - rig.last));
  rig.last = elapsed;
  const { anim } = rig;
  if (view.n !== anim.to) Object.assign(anim, view.n === anim.to + 1 ? { from: anim.to, to: view.n, t: 0 } : { from: view.n, to: view.n, t: 1 });
  anim.t = Math.min(1, anim.t + dt / STEP_S);
  const r0 = view.rows[Math.min(anim.from, view.rows.length - 1)];
  const r1 = view.rows[Math.min(anim.to, view.rows.length - 1)];
  const slide = ease(anim.t / 0.5);
  const zoom = ease((anim.t - 0.5) / 0.5);
  const w0 = windowOf(r0);
  const w1 = windowOf(r1);
  const win = { mid: lerp(w0.mid, w1.mid, zoom), half: w0.half * (w1.half / w0.half) ** zoom };
  const isMoving = anim.from !== anim.to;
  const isLate = anim.t >= 0.5;

  const { scale, tags, leaders } = rig;
  placeTicks(scale, win);
  const fy = yOf(win, lerp(r0.f, r1.f, slide));
  const gy = yOf(win, lerp(r0.g, r1.g, slide));
  placeOn(scale.f, fy);
  placeOn(scale.g, gy);
  const aFade = isMoving ? Math.max(1 - anim.t / 0.15, (anim.t - 0.8) / 0.2) : 1;
  placeOn(scale.a, yOf(win, isMoving && !isLate ? r0.a : r1.a));
  scale.aMat.opacity = Math.max(0, Math.min(1, aFade));
  tags.a.material.opacity = scale.aMat.opacity;
  placeOn(scale.lub, yOf(win, view.lub));
  tags.lub.visible = scale.lub.visible;
  tags.lub.position.y = scale.lub.position.y;

  const now = isMoving && !isLate ? r0 : r1;
  relabel(tags.f, now.tags.f, TAG_BG.f);
  relabel(tags.g, now.tags.g, TAG_BG.g);
  relabel(tags.a, (isMoving && !isLate ? r0 : r1).tags.a, TAG_BG.a);
  const tip = SCALE.x + SCALE.w / 2 + 0.18;
  const from = tags.f.position.x - 0.03;
  setLeader(leaders.f, from, yAt(TAG_ROW.f), tip, fy);
  setLeader(leaders.g, from, yAt(TAG_ROW.g), tip, gy);
  setLeader(leaders.a, from, yAt(TAG_ROW.a), SCALE.x + SCALE.w / 2, scale.a.position.y);
  leaders.a.material.opacity = 0.8 * scale.aMat.opacity;

  forEach(toPairs({ ...scale.glow, ...rig.sasando.glow }), ([key, mats]) => {
    const on = glowOf(key, view);
    forEach(mats, (m) => {
      // Remember each material's own glow once, to return to it when the pointer leaves.
      const { base = { hex: m.emissive.getHex(), i: m.emissiveIntensity } }: { base?: { hex: number; i: number } } = m.userData;
      m.userData.base = base;
      m.emissive.setHex(on > 0 ? GLOW : base.hex);
      m.emissiveIntensity = on > 0 ? on : base.i;
    });
  });

  const turns = lerp(anim.from, anim.to, slide);
  const goal = Math.PI * (1 - 2 ** -turns);
  rig.peg += (goal - rig.peg) * Math.min(1, dt * 6);
  rig.sasando.peg.rotation.z = rig.peg;
  const beat = Math.min(1, lerp(r0.span, r1.span, slide) / Math.max(1e-12, view.rows[0].span));
  const { active } = rig.sasando;
  const { baseX = 0 }: { baseX?: number } = active.userData;
  active.position.x = baseX + Math.sin(elapsed * 46) * 0.012 * beat;
}
