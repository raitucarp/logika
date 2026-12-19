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

const widest = (texts: (string | null)[], size: number) => max(map(uniq(texts), (text) => (text ? measure(text, size) : 0))) ?? 0;

/** Records a bank may plausibly carry, for sizing: its fullest loads (or fractions near √2), and the stops. */
function probes(spec: Spec, bank: BankId): [number, number][] {
  const { build, cap } = spec[bank];
  const c = cap ?? 18;
  const stops = map(spec.stops, (stop): [number, number] => (stop.kind === "best" ? [0, 1] : stop.value));
  const isReal = build === "cut" || build === "decimal";
  const fullest: [number, number][] = isReal ? [[141, 100], [143, 100], [-7, 20]] : [[c, c], [-c, c], [c, 1]];
  return [...fullest, ...stops];
}

/** Every side line the level can show: the set lines of its records, or both verdicts on the real. */
function sideTexts(labels: Labels, spec: Spec) {
  const core = initCore(spec);
  return flatMap(BANKS, (bankId) => map(probes(spec, bankId), (rep) => subText(labels, spec, bankId, { ...core, reps: { ...core.reps, [bankId]: rep } })));
}

const recordTexts = (labels: Labels, spec: Spec) => flatMap(BANKS, (bankId) => map(probes(spec, bankId), (rep) => repText(labels, spec[bankId].build, rep, false)));

function dimsOf(spec: Spec, labels: Labels): Dims {
  const { bankSign, bank, buildSet } = labels;
  const { stops } = spec;
  const goals = flatMap(BANKS, (bankId) => flatMap([undefined, ...stops], (stop) => [goalText(labels, spec, bankId, stop, false), goalText(labels, spec, bankId, stop, true)]));
  const banks = map(BANKS, (bankId) => fill(bankSign, { bank: bank[bankId], set: buildSet[spec[bankId].build] }));
  const plain = map(stops, (stop) => (stop.kind === "best" ? "" : repText(labels, "signed", canonical("signed", stop.value), true)));
  return {
    label: widest([...recordTexts(labels, spec), ...plain], SIZE.label),
    goal: widest(goals, SIZE.side),
    side: widest(sideTexts(labels, spec), SIZE.side),
    bank: widest(banks, SIZE.bank),
    plaques: map(allPhases(labels, spec), (allPhase) => map(allPhase, ({ text }) => measure(text, SIZE.plaque))),
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dims: Dims, choice: { readonly isTall: boolean; readonly isStacked: boolean; readonly cols: number }, width: number, height: number, px: number) {
  const step = (k: number, left: number): Plan => {
    const plan = makePlan(dims, { ...choice, k });
    const need = (px * 1.5) / (MIN_SIZE * viewFor(plan.box, width, height).ppu);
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
    const isCurrentlyTall = isTall(w, h);
    const px = isCurrentlyTall && w < 500 ? 12 : 14;
    const choices = flatMap([false, true], (isStacked) => map(isCurrentlyTall ? [1, 2, 3] : [1], (cols) => ({ isTall: isCurrentlyTall, isStacked, cols })));
    const tries = map(choices, (choice) => settle(dims, choice, w, h, px));
    const ppu = ({ box }: Plan) => viewFor(box, w, h).ppu;
    const ok = filter(tries, (attempt) => (MIN_SIZE * attempt.k * ppu(attempt)) / 1.5 >= px - 0.05);
    const plan = maxBy(ok.length ? ok : tries, ppu) ?? tries[0];
    place(plan);
    applyView(stage, viewFor(plan.box, w, h), w, h);
  };
  return { fit };
}
