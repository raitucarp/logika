import { constant, every, filter, find, map, range, sortBy, union } from "lodash-es";
import { match } from "ts-pattern";
import { applyOperation, canonical, loadOf, valueApply, valueOf } from "./builds";
import { compareRationals, qeq, type Rational } from "./numbers";
import { bestMark } from "./realcheck";
import type { BankId, MoveSpecification, Representative, Specification, Stop } from "./types";
import { BANKS, Core, needsTranslation, operationOf, valueNow } from "./core";

export type Outcome =
  | { readonly kind: "ok"; readonly core: Core }
  | { readonly kind: "full"; readonly bank: BankId; readonly representative: Representative }
  | { readonly kind: "raw"; readonly bank: BankId }
  | { readonly kind: "none"; readonly bank: BankId };

/** Press lever i. */
export function press(specification: Specification, core: Core, index: number): Outcome {
  const { isPlain, isTranslated, representatives, used } = core;
  const move = specification.moves[index];
  const raw = move.operation === "pempek" && !isPlain && !isTranslated ? needsTranslation(specification)[0] : undefined;
  if (raw) return { kind: "raw", bank: raw };
  const operation = operationOf(move);
  const applyLeverToBank = (bankId: BankId) => {
    const build = specification[bankId].build;
    const representative = isPlain
      ? canonical(build, valueApply(valueOf(build, representatives[bankId]), operation))
      : applyOperation(build, representatives[bankId], operation);
    return {
      bankId,
      representative,
      isFull:
        !!representative &&
        !isPlain &&
        specification[bankId].cap !== undefined &&
        loadOf(build, representative) > (specification[bankId].cap ?? 0),
    };
  };
  const next = map(BANKS, applyLeverToBank);
  const [{ representative: ilir }, { representative: ulu }] = next;
  if (!ilir) return { kind: "none", bank: "ilir" };
  if (!ulu) return { kind: "none", bank: "ulu" };
  const full = find(next, "isFull");
  if (full?.representative) return { kind: "full", bank: full.bankId, representative: full.representative };
  const hasTrack = !isPlain && move.operation !== "ringkas";
  return {
    kind: "ok",
    core: {
      representatives: { ilir, ulu },
      isPlain,
      isTranslated: move.operation === "pempek" ? false : isTranslated,
      used: hasTrack ? sortBy(union(used, [index])) : used,
    },
  };
}

/** Is there anything to translate right now? */
export const canTranslate = (specification: Specification, { isPlain, isTranslated }: Core) => {
  const isPempek = (move: MoveSpecification) => move.operation === "pempek";
  return !isPlain && !isTranslated && needsTranslation(specification).length > 0 && specification.moves.some(isPempek);
};

export const translate = (core: Core): Core => ({ ...core, isTranslated: true });

/** Levers that must be tried in the built view before the number-only view opens. */
export const toVerify = (specification: Specification) => {
  const isNotRingkas = (index: number) => specification.moves[index].operation !== "ringkas";
  return filter(range(specification.moves.length), isNotRingkas);
};

export const verified = (specification: Specification, { used }: Core) => {
  const isInUsed = (index: number) => used.includes(index);
  return every(toVerify(specification), isInUsed);
};

export const canForget = (specification: Specification, core: Core) =>
  !core.isPlain &&
  (specification.forget === "open" || (specification.forget === "verify" && verified(specification, core)));

/** Forget the builds: both rafts keep only their numbers (plainest records). */
export const forget = (specification: Specification, core: Core): Core => {
  const { ilir, ulu } = specification;
  const value = valueNow(specification, core);
  return {
    ...core,
    isPlain: true,
    isTranslated: false,
    representatives: { ilir: canonical(ilir.build, value), ulu: canonical(ulu.build, value) },
  };
};

/** The value a stop asks for ("best": the highest mark below the level's real). */
export const stopValue = ({ square }: Specification, stop: Stop): Rational =>
  stop.kind === "best" ? bestMark(square ?? 2, stop.exponent) : stop.value;

/** Is the stop reached at value v? ("best" stops are only reached by a claim.) */
export const stopMet = (specification: Specification, stop: Stop, rational: Rational) => {
  const whenEqualStop = () => qeq(rational, stopValue(specification, stop));
  const whenAtMostStop = () => compareRationals(rational, stopValue(specification, stop)) <= 0;
  const whenAtLeastStop = () => compareRationals(rational, stopValue(specification, stop)) >= 0;
  return match(stop.kind)
    .with("eq", whenEqualStop)
    .with("le", whenAtMostStop)
    .with("ge", whenAtLeastStop)
    .with("best", constant(false))
    .exhaustive();
};

/** Index of the first stop not yet met, starting at `from`. */
export const advance = (specification: Specification, from: number, rational: Rational): number =>
  from < specification.stops.length && stopMet(specification, specification.stops[from], rational)
    ? advance(specification, from + 1, rational)
    : from;

/** Does a claim at value v finish the "best" stop? */
export const claimRight = (specification: Specification, stop: Stop, rational: Rational) =>
  stop.kind === "best" && qeq(rational, stopValue(specification, stop));

interface BlemishOfInput {
  readonly faults: number;
  readonly moves: number;
  readonly targetMoves: number;
  readonly slack: number;
}

export const blemishOf = ({ faults, moves, targetMoves, slack }: BlemishOfInput) =>
  2 * faults + Math.max(0, moves - targetMoves - slack);

export const starsFor = (blemish: number): 1 | 2 | 3 =>
  match(blemish)
    .returnType<1 | 2 | 3>()
    .when(constant(blemish === 0), constant(3))
    .when(constant(blemish <= 3), constant(2))
    .otherwise(constant(1));
