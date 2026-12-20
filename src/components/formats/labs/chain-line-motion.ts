import * as THREE from "three";
import { clamp, find, forEach, join } from "lodash-es";
import { match } from "ts-pattern";
import { END_X, SLOT_X, START_X, type LineRig } from "./chain-line-scene";
import type { StationRig } from "./chain-line-scene";

interface WhenMoveInput {
  leg: number;
  progress: number;
}

interface WhenServeInput {
  progress: number;
}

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
  | { kind: "move"; leg: number; progress: number }
  | { kind: "work"; leg: number; progress: number }
  | { kind: "serve"; progress: number }
  | { kind: "done" };

/** Where the lump is in its trip, `s` seconds after the run started, for a line of `n` stations. */
export function phaseAt(seconds: number, stationCount: number): Phase {
  if (seconds < 0) return { kind: "idle" };
  const leg = Math.floor(seconds / LEG);
  const local = seconds - leg * LEG;
  if (leg >= stationCount)
    return seconds - stationCount * LEG < MOVE
      ? { kind: "serve", progress: (seconds - stationCount * LEG) / MOVE }
      : { kind: "done" };
  return local < MOVE
    ? { kind: "move", leg, progress: local / MOVE }
    : { kind: "work", leg, progress: (local - MOVE) / WORK };
}

const ease = (progress: number) => progress * progress * (3 - 2 * progress);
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
  const slideStation = (station: StationRig) => {
    station.slot += (Math.max(0, view.order.indexOf(station.id)) - station.slot) * 0.12;
    station.group.position.x = THREE.MathUtils.lerp(SLOT_X[0], SLOT_X[2], station.slot / 2);
    station.ring.visible = view.picked === station.id;
    station.tool.position.y += (Number(station.tool.userData.restY) - station.tool.position.y) * 0.2;
  };

  forEach(rig.stations, slideStation);

  const length = view.order.length;
  const slotX = (index: number) => SLOT_X[clamp(index, 0, SLOT_X.length - 1)];
  const phase: Phase = rig.runAt < 0 ? { kind: "idle" } : phaseAt(elapsed - rig.runAt, length);
  const whenIdle = () => ({ x: START_X, y: REST_Y, state: view.trip[0] });
  const whenMove = ({ leg, progress }: WhenMoveInput) => ({
    x: THREE.MathUtils.lerp(leg === 0 ? START_X : slotX(leg - 1), slotX(leg), ease(progress)),
    y: THREE.MathUtils.lerp(leg === 0 ? REST_Y : WORK_Y, WORK_Y, ease(progress)) + Math.sin(Math.PI * progress) * 0.25,
    state: view.trip[leg],
  });
  const whenWork = ({ leg, progress }: WhenMoveInput) => {
    const tool = find(rig.stations, { id: view.order[leg] })?.tool;
    if (tool) tool.position.y = Number(tool.userData.restY) + Math.abs(Math.sin(progress * Math.PI * 4)) * 0.12;
    return {
      x: slotX(leg),
      y: WORK_Y + Math.sin(progress * Math.PI * 6) * 0.03,
      state: progress > 0.6 ? view.trip[leg + 1] : view.trip[leg],
    };
  };
  const whenServe = ({ progress }: WhenServeInput) => ({
    x: THREE.MathUtils.lerp(slotX(length - 1), END_X, ease(progress)),
    y: THREE.MathUtils.lerp(WORK_Y, 0.32, ease(progress)) + Math.sin(Math.PI * progress) * 0.2,
    state: view.trip[length],
  });
  const whenDone = () => ({ x: END_X, y: 0.32, state: view.trip[length] });
  const at = match(phase)
    .with({ kind: "idle" }, whenIdle)
    .with({ kind: "move" }, whenMove)
    .with({ kind: "work" }, whenWork)
    .with({ kind: "serve" }, whenServe)
    .with({ kind: "done" }, whenDone)
    .exhaustive();

  rig.lump.position.set(at.x, at.y, 0);
  const target = rig.colors[at.state ?? ""];
  if (target) rig.lumpMaterial.color.lerp(color.copy(target), 0.15);
  rig.water.position.y = -0.55 + Math.sin(elapsed * 0.8) * 0.006;
}
