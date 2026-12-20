import { constant, map, some } from "lodash-es";
import { match, P } from "ts-pattern";
import { canonical, valueOf } from "./builds";
import { showDecimal, showDigits, showFraction, showInteger } from "./numbers";
import { cutHas, decimalBelow, rootText } from "./realcheck";
import { needsTranslation, type Core } from "./core";
import type { BankId, Build, Labels, Representative, Specification, Stop, MoveSpecification, Ask } from "./types";

type SlipBuild = "slip" | "slipAlt";

/** Turns records, stops and phases into in-world Unicode text. */

/** Fills `{key}` placeholders; unknown keys (and set braces) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

/** A record as its bank writes it (or only the number, in the number-only view). */
export function representativeText(labels: Labels, build: Build, representative: Representative, isPlain: boolean) {
  const { slipText, fractionText, cutText } = labels;
  if (isPlain)
    return build === "decimal"
      ? showDecimal(valueOf(build, representative), 1)
      : showFraction(valueOf(build, representative));
  const whenSlipRecord = () => fill(slipText, { a: representative[0], b: representative[1] });
  const whenFractionRecord = () => fill(fractionText, { p: showInteger(representative[0]), q: representative[1] });
  const whenCutRecord = () => fill(cutText, { x: showFraction(representative) });
  const whenDecimalRecord = () => showDecimal(representative, 1);
  const whenSignedOrLowest = () => showFraction(representative);
  return match(build)
    .with(P.union("slip", "slipAlt"), whenSlipRecord)
    .with("frac", whenFractionRecord)
    .with("cut", whenCutRecord)
    .with("decimal", whenDecimalRecord)
    .with(P.union("signed", "lowest"), whenSignedOrLowest)
    .exhaustive();
}

/** The second line beside a raft: its pair as a set (rival pairs), or its verdict on the real. */
export function subText(labels: Labels, specification: Specification, bank: BankId, core: Core): string | null {
  const { representatives, isPlain: isCurrentlyPlain } = core;
  const { pairSet, pairSetAlt, cutIn, cutOut, decimalBelowText, decimalAboveText } = labels;
  const build = specification[bank].build;
  const representative = representatives[bank];
  const square = specification.square ?? 2;
  const whenSlipSet = (slipBuild: SlipBuild) => {
    if (!specification.showSets || isCurrentlyPlain) return null;
    return fill(slipBuild === "slip" ? pairSet : pairSetAlt, { a: representative[0], b: representative[1] });
  };
  const whenCutVerdict = () => fill(cutHas(square, representative) ? cutIn : cutOut, { s: square });
  const whenDecimalVerdict = () =>
    fill(decimalBelow(square, representative) ? decimalBelowText : decimalAboveText, { root: rootText(square) });
  return match(build)
    .with(P.union("slip", "slipAlt"), whenSlipSet)
    .with("cut", whenCutVerdict)
    .with("decimal", whenDecimalVerdict)
    .otherwise(constant(null));
}

/** A bank's goal sign for a stop (null: every stop is done). */
export function goalText(
  labels: Labels,
  specification: Specification,
  bank: BankId,
  stop: Stop | undefined,
  isPlain: boolean
) {
  const { goalDone, goalBest } = labels;
  if (!stop) return goalDone;
  if (stop.kind === "best") return fill(goalBest, { unit: showDigits(1, stop.exponent), s: specification.square ?? 2 });
  const build = specification[bank].build;
  const representative = stop[bank] ?? canonical(build, stop.value);
  return fill(labels.goal[stop.kind], { rep: representativeText(labels, build, representative, isPlain) });
}

const isPempek = (move: MoveSpecification) => move.operation === "pempek";

export const hasPempek = (specification: Specification) => some(specification.moves, isPempek);

const keepLatestPempekCount = (move: number, moveSpecification: MoveSpecification) =>
  moveSpecification.operation === "pempek" ? moveSpecification.pempekCount : move;
export const countPempek = (specification: Specification) => specification.moves.reduce(keepLatestPempekCount, 0);

export interface PlaqueItem {
  readonly id: string;
  readonly text: string;
  readonly tone: "lever" | "tool" | "answer" | "question";
}

const createAnswerPlaque = (option: string, index: number) => ({
  id: `ask:${index}`,
  text: option,
  tone: "answer" as const,
});
const createMovePlaque = (move: MoveSpecification, index: number) => ({
  id: `move:${index}`,
  text: move.sign,
  tone: move.operation === "ringkas" ? ("tool" as const) : ("lever" as const),
});

/** The plaques of a phase: phase 0 is the route, phase i > 0 is question i − 1. */
export function plaquesOf(labels: Labels, specification: Specification, phase: number): PlaqueItem[] {
  const { asks, forget, stops } = specification;
  const { repeatPlaque, translatePlaque, forgetPlaque, claimPlaque } = labels;
  if (phase > 0) {
    const ask = asks?.[phase - 1];
    if (!ask) return [];
    return [
      { id: "repeat", text: fill(repeatPlaque, { sign: ask.sign }), tone: "question" as const },
      ...map(ask.options, createAnswerPlaque),
    ];
  }
  const pempekCount = countPempek(specification);
  const isBest = ({ kind }: Stop) => kind === "best";
  return [
    ...map(specification.moves, createMovePlaque),
    ...(hasPempek(specification) && needsTranslation(specification).length > 0
      ? [{ id: "tr", text: fill(translatePlaque, { n: pempekCount }), tone: "tool" as const }]
      : []),
    ...(forget ? [{ id: "forget", text: forgetPlaque, tone: "tool" as const }] : []),
    ...(some(stops, isBest) ? [{ id: "claim", text: claimPlaque, tone: "tool" as const }] : []),
  ];
}

const toPhaseNumber = (_: Ask, index: number) => index + 1;

/** Every phase's plaques (for the layout). */
export const allPhases = (labels: Labels, specification: Specification) => {
  const readPlaques = (phase: number) => plaquesOf(labels, specification, phase);
  return map([0, ...map(specification.asks ?? [], toPhaseNumber)], readPlaques);
};
