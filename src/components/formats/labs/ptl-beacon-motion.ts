import { filter, find, forEach, last, map, size } from "lodash-es";
import { match } from "ts-pattern";
import type { PtlPattern } from "@/data/schema/partial-lab";
import type { BeaconRig } from "./ptl-beacon-scene";

/** One press of "ask": a fresh id and the boats that flash, in order. */
export interface PulseView {
  readonly id: number;
  readonly xs: string[];
}

export interface BeaconView {
  /** The replies the book gives each signal (none, one, or a clash of several). */
  readonly replies: Record<string, string[]>;
  /** Keys `x>y` of the pairs already lit: the graph built so far. */
  readonly lit: Set<string>;
  /** A request to play flashes; a new `id` starts the signals `xs` one after another. */
  readonly pulse: PulseView;
}

/** Seconds one exchange takes (the boat blinks, the lamp turns, the lamp answers), also the gap between boats. */
export const EXCHANGE = 2.7;
const ANSWER_FROM = 0.7;
const ANSWER_LEN = 1.8;
const EASE = 0.1;

/** Shortest signed difference of two angles. */
const angleGap = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

/** Two short blinks of a boat lantern during the first half second. */
const blinkOn = (t: number) => (t >= 0 && t < 0.16) || (t >= 0.26 && t < 0.42);

/** Is the lamp lit at time `u` of its answer, for each light pattern? */
const patternOn = (pattern: PtlPattern, u: number) =>
  match(pattern)
    .with("long", () => true)
    .with("short3", () => u < 0.9 && u % 0.3 < 0.15)
    .with("slow2", () => u < 1.5 && u % 0.75 < 0.42)
    .with("sweep", () => true)
    .exhaustive();

/** The lamp during an answer: lit or dark, and how far the head swings off the boat (the sweep, or the nervous flicker of a clash). */
function answerOf(patterns: Record<string, PtlPattern>, ys: string[], u: number) {
  return match(size(ys))
    .with(0, () => ({ on: false, swing: 0 }))
    .with(1, () => {
      const pattern = patterns[ys[0]] ?? "long";
      return { on: patternOn(pattern, u), swing: pattern === "sweep" ? -0.5 + (u / ANSWER_LEN) * 1.0 : 0 };
    })
    .otherwise(() => ({ on: Math.floor(u / 0.07) % 3 !== 0, swing: Math.sin(u * 37) * 0.18 }));
}

/** One frame of the lighthouse: boats bob, scheduled boats blink, the head turns, the lamp answers in its pattern or stays dark. */
export function stepBeacon(rig: BeaconRig | null, view: BeaconView, elapsed: number) {
  if (!rig) return;
  if (view.pulse.id !== rig.lastPulse) {
    rig.lastPulse = view.pulse.id;
    rig.schedule = map(view.pulse.xs, (x, i) => ({ x, at: elapsed + i * EXCHANGE }));
  }
  const live = last(filter(rig.schedule, ({ at }) => at <= elapsed && elapsed - at < EXCHANGE));
  const t = live ? elapsed - live.at : -1;

  forEach(rig.boats, ({ group, phase, lanternMat, x }) => {
    group.position.y = Math.sin(elapsed * 1.6 + phase) * 0.025;
    group.rotation.z = Math.sin(elapsed * 1.2 + phase) * 0.04;
    lanternMat.emissiveIntensity = live?.x === x && blinkOn(t) ? 2.6 : 0.12;
  });

  const u = t - ANSWER_FROM;
  const isAnswering = Boolean(live) && u >= 0 && u < ANSWER_LEN;
  const answer = live && isAnswering ? answerOf(rig.patterns, view.replies[live.x] ?? [], u) : { on: false, swing: 0 };
  const boat = live ? find(rig.boats, { x: live.x }) : undefined;
  if (boat && t > 0.3) rig.head.rotation.y += angleGap(rig.head.rotation.y, boat.yaw + answer.swing) * 0.18;

  const on = answer.on ? 1 : 0;
  rig.lampMat.emissiveIntensity += ((answer.on ? 2.4 : 0.08) - rig.lampMat.emissiveIntensity) * 0.45;
  rig.coneMat.opacity += (on * 0.3 - rig.coneMat.opacity) * 0.45;
  rig.light.intensity += (on * 6 - rig.light.intensity) * 0.45;

  /** A lit pair shows its beam only once its own exchange has reached the answer. */
  const pending = new Set(map(filter(rig.schedule, ({ at }) => elapsed < at + ANSWER_FROM), "x"));
  forEach(rig.beams, (b) => {
    const isShown = view.lit.has(b.key) && !pending.has(b.x);
    b.s += ((isShown ? 1 : 0) - b.s) * EASE;
    b.mat.opacity = 0.55 * b.s;
    b.mesh.visible = b.s > 0.01;
  });
}
