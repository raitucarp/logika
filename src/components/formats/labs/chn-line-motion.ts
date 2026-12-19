import * as THREE from "three";
import { clamp, find, forEach, join } from "lodash-es";
import { match } from "ts-pattern";
import { END_X, SLOT_X, START_X, type LineRig } from "./chn-line-scene";

export interface LineView {
  readonly order: string[];
  /** The states the lump passes through: the start, then the output of each station. */
  readonly trip: string[];
  /** Grows by one every time the learner presses run. */
  readonly run: number;
  readonly picked: string | null;
}

const MOVE = 0.7;
const WORK = 0.8;
const LEG = MOVE + WORK;
const REST_Y = 0.2;
const WORK_Y = 0.78;

type Phase =
  | { kind: "idle" }
  | { kind: "move"; leg: number; t: number }
  | { kind: "work"; leg: number; t: number }
  | { kind: "serve"; t: number }
  | { kind: "done" };

/** Where the lump is in its trip, `s` seconds after the run started, for a line of `n` stations. */
export function phaseAt(s: number, n: number): Phase {
  if (s < 0) return { kind: "idle" };
  const leg = Math.floor(s / LEG);
  const local = s - leg * LEG;
  if (leg >= n) return s - n * LEG < MOVE ? { kind: "serve", t: (s - n * LEG) / MOVE } : { kind: "done" };
  return local < MOVE ? { kind: "move", leg, t: local / MOVE } : { kind: "work", leg, t: (local - MOVE) / WORK };
}

const ease = (t: number) => t * t * (3 - 2 * t);
const color = new THREE.Color();

/** One frame of the sago line: stations slide to their slots, the lump travels and takes the colour of each output. */
export function stepLine(rig: LineRig | null, view: LineView, elapsed: number) {
  if (!rig) return;
  const key = join(view.order, ",");
  if (view.run !== rig.lastRun) {
    rig.lastRun = view.run;
    rig.runAt = elapsed;
    rig.orderKey = key;
  }
  if (key !== rig.orderKey) rig.runAt = -1;

  forEach(rig.stations, (st) => {
    st.slot += (Math.max(0, view.order.indexOf(st.id)) - st.slot) * 0.12;
    st.group.position.x = THREE.MathUtils.lerp(SLOT_X[0], SLOT_X[2], st.slot / 2);
    st.ring.visible = view.picked === st.id;
    st.tool.position.y += (Number(st.tool.userData.restY) - st.tool.position.y) * 0.2;
  });

  const n = view.order.length;
  const slotX = (i: number) => SLOT_X[clamp(i, 0, SLOT_X.length - 1)];
  const phase: Phase = rig.runAt < 0 ? { kind: "idle" } : phaseAt(elapsed - rig.runAt, n);
  const at = match(phase)
    .with({ kind: "idle" }, () => ({ x: START_X, y: REST_Y, state: view.trip[0] }))
    .with({ kind: "move" }, ({ leg, t }) => ({
      x: THREE.MathUtils.lerp(leg === 0 ? START_X : slotX(leg - 1), slotX(leg), ease(t)),
      y: THREE.MathUtils.lerp(leg === 0 ? REST_Y : WORK_Y, WORK_Y, ease(t)) + Math.sin(Math.PI * t) * 0.25,
      state: view.trip[leg],
    }))
    .with({ kind: "work" }, ({ leg, t }) => {
      const tool = find(rig.stations, { id: view.order[leg] })?.tool;
      if (tool) tool.position.y = Number(tool.userData.restY) + Math.abs(Math.sin(t * Math.PI * 4)) * 0.12;
      return { x: slotX(leg), y: WORK_Y + Math.sin(t * Math.PI * 6) * 0.03, state: t > 0.6 ? view.trip[leg + 1] : view.trip[leg] };
    })
    .with({ kind: "serve" }, ({ t }) => ({
      x: THREE.MathUtils.lerp(slotX(n - 1), END_X, ease(t)),
      y: THREE.MathUtils.lerp(WORK_Y, 0.32, ease(t)) + Math.sin(Math.PI * t) * 0.2,
      state: view.trip[n],
    }))
    .with({ kind: "done" }, () => ({ x: END_X, y: 0.32, state: view.trip[n] }))
    .exhaustive();

  rig.lump.position.set(at.x, at.y, 0);
  const target = rig.colors[at.state ?? ""];
  if (target) rig.lumpMat.color.lerp(color.copy(target), 0.15);
  rig.water.position.y = -0.55 + Math.sin(elapsed * 0.8) * 0.006;
}
