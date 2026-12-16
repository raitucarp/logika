import { filter, flatMap, map, max, maxBy, uniq } from "lodash-es";
import type { IsoStage } from "../engine";
import { canonical } from "./builds";
import { applyView, isTall, viewFor } from "./frame";
import { makePlan, MIN_SIZE, SIZE, type Dims, type Plan } from "./plan";
import { BANKS, initCore } from "./rules";
import { measure } from "./sprites";
import { allPhases, fill, goalText, repText, subText } from "./text";
import type { BankId, Labels, Spec } from "./types";

/**
 * Picks the text scale for the canvas: it grows until the smallest in-world
 * text is at least 14 CSS px (12 on phones). Call `fit()` every frame; it
 * only acts when the canvas size changes.
 */

const widest = (texts: (string | null)[], size: number) => max(map(uniq(texts), (t) => (t ? measure(t, size) : 0))) ?? 0;

/** Records a bank may plausibly carry, for sizing: its fullest loads (or fractions near √2), and the stops. */
function probes(spec: Spec, bank: BankId): [number, number][] {
  const { build, cap } = spec[bank];
  const c = cap ?? 18;
  const stops = map(spec.stops, (s) => (s.kind === "best" ? ([0, 1] as [number, number]) : s.value));
  const real = build === "cut" || build === "decimal";
  return [...(real ? [[141, 100], [143, 100], [-7, 20]] : [[c, c], [-c, c], [c, 1]]), ...stops] as [number, number][];
}

/** Every side line the level can show: the set lines of its records, or both verdicts on the real. */
function sideTexts(labels: Labels, spec: Spec) {
  const core = initCore(spec);
  return flatMap(BANKS, (b) => map(probes(spec, b), (rep) => subText(labels, spec, b, { ...core, reps: { ...core.reps, [b]: rep } })));
}

const recordTexts = (labels: Labels, spec: Spec) => flatMap(BANKS, (b) => map(probes(spec, b), (rep) => repText(labels, spec[b].build, rep, false)));

function dimsOf(spec: Spec, labels: Labels): Dims {
  const goals = flatMap(BANKS, (b) => flatMap([undefined, ...spec.stops], (s) => [goalText(labels, spec, b, s, false), goalText(labels, spec, b, s, true)]));
  const banks = map(BANKS, (b) => fill(labels.bankSign, { bank: labels.bank[b], set: labels.buildSet[spec[b].build] }));
  const plain = map(spec.stops, (s) => (s.kind === "best" ? "" : repText(labels, "signed", canonical("signed", s.value), true)));
  return {
    label: widest([...recordTexts(labels, spec), ...plain], SIZE.label),
    goal: widest(goals, SIZE.side),
    side: widest(sideTexts(labels, spec), SIZE.side),
    bank: widest(banks, SIZE.bank),
    plaques: map(allPhases(labels, spec), (ps) => map(ps, (p) => measure(p.text, SIZE.plaque))),
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dims: Dims, choice: { tall: boolean; stacked: boolean; cols: number }, w: number, h: number, px: number) {
  const step = (k: number, left: number): Plan => {
    const plan = makePlan(dims, { ...choice, k });
    const need = (px * 1.5) / (MIN_SIZE * viewFor(plan.box, w, h).ppu);
    return left <= 0 || need <= k ? plan : step(Math.max(k, need * 1.04), left - 1);
  };
  return step(1, 8);
}

export function createLayout(stage: IsoStage, spec: Spec, labels: Labels, place: (plan: Plan) => void) {
  const seen = { w: 0, h: 0 };
  const dims = dimsOf(spec, labels);
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = stage.canvas;
    if (w <= 0 || h <= 0 || (Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1)) return;
    Object.assign(seen, { w, h });
    const tall = isTall(w, h);
    const px = tall && w < 500 ? 12 : 14;
    const choices = flatMap([false, true], (stacked) => map(tall ? [1, 2, 3] : [1], (cols) => ({ tall, stacked, cols })));
    const tries = map(choices, (choice) => settle(dims, choice, w, h, px));
    const ppu = (p: Plan) => viewFor(p.box, w, h).ppu;
    const ok = filter(tries, (p) => (MIN_SIZE * p.k * ppu(p)) / 1.5 >= px - 0.05);
    const plan = maxBy(ok.length ? ok : tries, ppu) ?? tries[0];
    place(plan);
    applyView(stage, viewFor(plan.box, w, h), w, h);
  };
  return { fit };
}
