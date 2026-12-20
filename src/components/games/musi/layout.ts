import { filter, flatMap, map, max, maxBy, uniq } from "lodash-es";
import type { IsometricStage } from "../engine";
import { canonical } from "./builds";
import { applyView, isTall, viewFor } from "./frame";
import { makePlan, MIN_SIZE, SIZE, type Dimensions, type Plan } from "./plan";
import { BANKS, initialCore } from "./core";
import { measure } from "./sprites";
import { allPhases, fill, goalText, representativeText, subText } from "./text";
import type { BankId, Labels, Specification, Stop } from "./types";
import type { PlaqueItem } from "./text";

interface Choice {
  isTall: boolean;
  isStacked: boolean;
  columns: number;
}

/**
 * Picks the text scale for the canvas: it grows until the smallest in-world
 * text is at least 14 CSS px (12 on phones). Call `fit()` every frame; it
 * only acts when the canvas size changes.
 */

const widest = (texts: (string | null)[], size: number) => {
  const measureOptionalText = (text: string | null) => (text ? measure(text, size) : 0);
  return max(map(uniq(texts), measureOptionalText)) ?? 0;
};

const readStopValue = (stop: Stop): [number, number] => (stop.kind === "best" ? [0, 1] : stop.value);

/** Records a bank may plausibly carry, for sizing: its fullest loads (or fractions near √2), and the stops. */
function probes(specification: Specification, bank: BankId): [number, number][] {
  const { build, cap } = specification[bank];
  const capacity = cap ?? 18;
  const stops = map(specification.stops, readStopValue);
  const isReal = build === "cut" || build === "decimal";
  const fullest: [number, number][] = isReal
    ? [
        [141, 100],
        [143, 100],
        [-7, 20],
      ]
    : [
        [capacity, capacity],
        [-capacity, capacity],
        [capacity, 1],
      ];
  return [...fullest, ...stops];
}

/** Every side line the level can show: the set lines of its records, or both verdicts on the real. */
function sideTexts(labels: Labels, specification: Specification) {
  const core = initialCore(specification);
  const createSideText = (bankId: BankId) => {
    const writeSubText = (representative: [number, number]) =>
      subText(labels, specification, bankId, {
        ...core,
        representatives: { ...core.representatives, [bankId]: representative },
      });
    return map(probes(specification, bankId), writeSubText);
  };
  return flatMap(BANKS, createSideText);
}

const recordTexts = (labels: Labels, specification: Specification) => {
  const createRecordText = (bankId: BankId) => {
    const writeRepresentativeText = (representative: [number, number]) =>
      representativeText(labels, specification[bankId].build, representative, false);
    return map(probes(specification, bankId), writeRepresentativeText);
  };
  return flatMap(BANKS, createRecordText);
};

const measurePlaqueText = ({ text }: PlaqueItem) => measure(text, SIZE.plaque);
const createPlaque = (allPhase: PlaqueItem[]) => map(allPhase, measurePlaqueText);

function dimensionsOf(specification: Specification, labels: Labels): Dimensions {
  const { bankSign, bank, buildSet } = labels;
  const { stops } = specification;
  const createGoal = (bankId: BankId) => {
    const listStopGoalTexts = (stop: Stop | undefined) => [
      goalText(labels, specification, bankId, stop, false),
      goalText(labels, specification, bankId, stop, true),
    ];
    return flatMap([undefined, ...stops], listStopGoalTexts);
  };
  const goals = flatMap(BANKS, createGoal);
  const createBank = (bankId: BankId) =>
    fill(bankSign, { bank: bank[bankId], set: buildSet[specification[bankId].build] });
  const banks = map(BANKS, createBank);
  const writePlainStop = (stop: Stop) =>
    stop.kind === "best" ? "" : representativeText(labels, "signed", canonical("signed", stop.value), true);
  const plain = map(stops, writePlainStop);
  return {
    label: widest([...recordTexts(labels, specification), ...plain], SIZE.label),
    goal: widest(goals, SIZE.side),
    side: widest(sideTexts(labels, specification), SIZE.side),
    bank: widest(banks, SIZE.bank),
    plaques: map(allPhases(labels, specification), createPlaque),
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dimensions: Dimensions, choice: Choice, width: number, height: number, pixels: number) {
  const step = (textScale: number, left: number): Plan => {
    const plan = makePlan(dimensions, { ...choice, textScale });
    const need = (pixels * 1.5) / (MIN_SIZE * viewFor(plan.box, width, height).ppu);
    return left <= 0 || need <= textScale ? plan : step(Math.max(textScale, need * 1.04), left - 1);
  };
  return step(1, 8);
}

type PlaceFunction = (plan: Plan) => void;

export function createLayout(
  stage: IsometricStage,
  specification: Specification,
  labels: Labels,
  place: PlaceFunction
) {
  const seen = { width: 0, height: 0 };
  const dimensions = dimensionsOf(specification, labels);
  const fit = () => {
    const { clientWidth: width, clientHeight: height } = stage.canvas;
    if (width <= 0 || height <= 0 || (Math.abs(width - seen.width) < 1 && Math.abs(height - seen.height) < 1)) return;
    Object.assign(seen, { width, height });
    const isCurrentlyTall = isTall(width, height);
    const pixels = isCurrentlyTall && width < 500 ? 12 : 14;
    const createChoice = (isStacked: boolean) => {
      const createColumnChoice = (columns: number) => ({ isTall: isCurrentlyTall, isStacked, columns });
      return map(isCurrentlyTall ? [1, 2, 3] : [1], createColumnChoice);
    };
    const choices = flatMap([false, true], createChoice);
    const createTry = (choice: Choice) => settle(dimensions, choice, width, height, pixels);
    const tries = map(choices, createTry);
    const ppu = ({ box }: Plan) => viewFor(box, width, height).ppu;
    const isTextLargeEnough = (attempt: Plan) => (MIN_SIZE * attempt.textScale * ppu(attempt)) / 1.5 >= pixels - 0.05;
    const ok = filter(tries, isTextLargeEnough);
    const plan = maxBy(ok.length ? ok : tries, ppu) ?? tries[0];
    place(plan);
    applyView(stage, viewFor(plan.box, width, height), width, height);
  };
  return { fit };
}
