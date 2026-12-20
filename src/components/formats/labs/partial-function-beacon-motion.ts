import { constant, filter, find, forEach, last, map, size } from "lodash-es";
import { match } from "ts-pattern";
import type { PartialFunctionPattern } from "@/data/schema/partial-lab";
import type { BeaconRig, BoatRig, BeamRig } from "./partial-function-beacon-scene";

interface IsExchangeLiveInput {
  at: number;
}

/** One press of "ask": a fresh id and the boats that flash, in order. */
export interface PulseView {
  readonly id: number;
  readonly signals: string[];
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
const ANSWER_LENGTH = 1.8;
const EASE = 0.1;

/** Shortest signed difference of two angles. */
const angleGap = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

/** Two short blinks of a boat lantern during the first half second. */
const blinkOn = (exchangeTime: number) =>
  (exchangeTime >= 0 && exchangeTime < 0.16) || (exchangeTime >= 0.26 && exchangeTime < 0.42);

/** Is the lamp lit at time `u` of its answer, for each light pattern? */
const patternOn = (pattern: PartialFunctionPattern, answerTime: number) =>
  match(pattern)
    .with("long", constant(true))
    .with("short3", constant(answerTime < 0.9 && answerTime % 0.3 < 0.15))
    .with("slow2", constant(answerTime < 1.5 && answerTime % 0.75 < 0.42))
    .with("sweep", constant(true))
    .exhaustive();

const whenZero = () => ({ on: false, swing: 0 });

/** The lamp during an answer: lit or dark, and how far the head swings off the boat (the sweep, or the nervous flicker of a clash). */
function answerOf(patterns: Record<string, PartialFunctionPattern>, yValues: string[], answerTime: number) {
  const whenOne = () => {
    const pattern = patterns[yValues[0]] ?? "long";
    return {
      on: patternOn(pattern, answerTime),
      swing: pattern === "sweep" ? -0.5 + (answerTime / ANSWER_LENGTH) * 1.0 : 0,
    };
  };
  const otherwiseNervousFlicker = () => ({
    on: Math.floor(answerTime / 0.07) % 3 !== 0,
    swing: Math.sin(answerTime * 37) * 0.18,
  });
  return match(size(yValues)).with(0, whenZero).with(1, whenOne).otherwise(otherwiseNervousFlicker);
}

/** One frame of the lighthouse: boats bob, scheduled boats blink, the head turns, the lamp answers in its pattern or stays dark. */
export function stepBeacon(rig: BeaconRig | null, view: BeaconView, elapsed: number) {
  if (!rig) return;
  if (view.pulse.id !== rig.lastPulse) {
    rig.lastPulse = view.pulse.id;
    const scheduleSignal = (x: string, index: number) => ({ x, at: elapsed + index * EXCHANGE });
    rig.schedule = map(view.pulse.signals, scheduleSignal);
  }
  const isExchangeLive = ({ at }: IsExchangeLiveInput) => at <= elapsed && elapsed - at < EXCHANGE;
  const live = last(filter(rig.schedule, isExchangeLive));
  const exchangeTime = live ? elapsed - live.at : -1;
  const rockBoat = ({ group, phase, lanternMaterial, x }: BoatRig) => {
    group.position.y = Math.sin(elapsed * 1.6 + phase) * 0.025;
    group.rotation.z = Math.sin(elapsed * 1.2 + phase) * 0.04;
    lanternMaterial.emissiveIntensity = live?.x === x && blinkOn(exchangeTime) ? 2.6 : 0.12;
  };

  forEach(rig.boats, rockBoat);

  const answerTime = exchangeTime - ANSWER_FROM;
  const isAnswering = Boolean(live) && answerTime >= 0 && answerTime < ANSWER_LENGTH;
  const answer =
    live && isAnswering ? answerOf(rig.patterns, view.replies[live.x] ?? [], answerTime) : { on: false, swing: 0 };
  const boat = live ? find(rig.boats, { x: live.x }) : undefined;
  if (boat && exchangeTime > 0.3) rig.head.rotation.y += angleGap(rig.head.rotation.y, boat.yaw + answer.swing) * 0.18;

  const on = answer.on ? 1 : 0;
  rig.lampMaterial.emissiveIntensity += ((answer.on ? 2.4 : 0.08) - rig.lampMaterial.emissiveIntensity) * 0.45;
  rig.coneMaterial.opacity += (on * 0.3 - rig.coneMaterial.opacity) * 0.45;
  rig.light.intensity += (on * 6 - rig.light.intensity) * 0.45;
  const isAnswerPending = ({ at }: IsExchangeLiveInput) => elapsed < at + ANSWER_FROM;

  /** A lit pair shows its beam only once its own exchange has reached the answer. */
  const pending = new Set(map(filter(rig.schedule, isAnswerPending), "x"));
  const fadeBeam = (beam: BeamRig) => {
    const isShown = view.lit.has(beam.key) && !pending.has(beam.x);
    beam.visibility += ((isShown ? 1 : 0) - beam.visibility) * EASE;
    beam.material.opacity = 0.55 * beam.visibility;
    beam.mesh.visible = beam.visibility > 0.01;
  };
  forEach(rig.beams, fadeBeam);
}
