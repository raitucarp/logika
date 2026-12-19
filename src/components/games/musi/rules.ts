import { every, filter, find, map, range, sortBy, union } from "lodash-es";
import { match } from "ts-pattern";
import { applyOp, canonical, holdsNat, loadOf, valueApply, valueOf, type Op } from "./builds";
import { qcmp, qeq, type Q } from "./numbers";
import { bestMark } from "./realcheck";
import type { BankId, MoveSpec, Rep, Spec, Stop } from "./types";

/**
 * Pure rules of the twin rafts. One lever drives both banks: each builder
 * carries it out on its own record. A lever is refused as a whole (a desync)
 * when one raft would sink under its load or when a natural number is handed
 * to a bank that has no natural numbers in it (it must be translated to
 * [n, 0] first). In the number-only view nobody looks at the records any
 * more: no loads, no translations, only the numbers.
 */

export const BANKS: BankId[] = ["ilir", "ulu"];

export interface Core {
  readonly reps: Record<BankId, Rep>;
  /** The number-only view ("forgetting the builds"). */
  readonly isPlain: boolean;
  /** The waiting pempek has been translated for the banks without ℕ. */
  readonly isTranslated: boolean;
  /** Levers already used in the built view (sorted). */
  readonly used: number[];
}

export function initCore(spec: Spec): Core {
  const start = (bankId: BankId): Rep => spec[bankId].start ?? canonical(spec[bankId].build, spec.start);
  return { reps: { ilir: start("ilir"), ulu: start("ulu") }, isPlain: false, isTranslated: false, used: [] };
}

/** The number both rafts float at (read from Ilir: they always agree). */
export const valueNow = ({ ilir }: Spec, { reps }: Core): Q => valueOf(ilir.build, reps.ilir);

export const opOf = (move: MoveSpec) =>
  match(move)
    .returnType<Op>()
    .with({ op: "pempek" }, ({ n }) => ({ op: "add", by: [n, 1] }))
    .with({ op: "add" }, ({ by }) => ({ op: "add", by }))
    .with({ op: "mul" }, ({ by }) => ({ op: "mul", by }))
    .with({ op: "neg" }, () => ({ op: "neg" }))
    .with({ op: "ringkas" }, () => ({ op: "ringkas" }))
    .exhaustive();

/** Banks that need the pempek translated before they can take it. */
export const needsTranslation = (spec: Spec) => filter(BANKS, (bankId) => !holdsNat(spec[bankId].build));

export type Outcome =
  | { readonly kind: "ok"; readonly core: Core }
  | { readonly kind: "full"; readonly bank: BankId; readonly rep: Rep }
  | { readonly kind: "raw"; readonly bank: BankId }
  | { readonly kind: "none"; readonly bank: BankId };

/** Press lever i. */
export function press(spec: Spec, core: Core, index: number): Outcome {
  const { isPlain, isTranslated, reps, used } = core;
  const move = spec.moves[index];
  const raw = move.op === "pempek" && !isPlain && !isTranslated ? needsTranslation(spec)[0] : undefined;
  if (raw) return { kind: "raw", bank: raw };
  const operation = opOf(move);
  const next = map(BANKS, (bankId) => {
    const build = spec[bankId].build;
    const rep = isPlain ? canonical(build, valueApply(valueOf(build, reps[bankId]), operation)) : applyOp(build, reps[bankId], operation);
    return { b: bankId, rep, isFull: !!rep && !isPlain && spec[bankId].cap !== undefined && loadOf(build, rep) > (spec[bankId].cap ?? 0) };
  });
  const [{ rep: ilir }, { rep: ulu }] = next;
  if (!ilir) return { kind: "none", bank: "ilir" };
  if (!ulu) return { kind: "none", bank: "ulu" };
  const full = find(next, "isFull");
  if (full?.rep) return { kind: "full", bank: full.b, rep: full.rep };
  const hasTrack = !isPlain && move.op !== "ringkas";
  return {
    kind: "ok",
    core: {
      reps: { ilir, ulu },
      isPlain,
      isTranslated: move.op === "pempek" ? false : isTranslated,
      used: hasTrack ? sortBy(union(used, [index])) : used,
    },
  };
}

/** Is there anything to translate right now? */
export const canTranslate = (spec: Spec, { isPlain, isTranslated }: Core) =>
  !isPlain && !isTranslated && needsTranslation(spec).length > 0 && spec.moves.some((move) => move.op === "pempek");

export const translate = (core: Core): Core => ({ ...core, isTranslated: true });

/** Levers that must be tried in the built view before the number-only view opens. */
export const toVerify = (spec: Spec) => filter(range(spec.moves.length), (index) => spec.moves[index].op !== "ringkas");

export const verified = (spec: Spec, { used }: Core) => every(toVerify(spec), (index) => used.includes(index));

export const canForget = (spec: Spec, core: Core) =>
  !core.isPlain && (spec.forget === "open" || (spec.forget === "verify" && verified(spec, core)));

/** Forget the builds: both rafts keep only their numbers (plainest records). */
export const forget = (spec: Spec, core: Core): Core => {
  const { ilir, ulu } = spec;
  const value = valueNow(spec, core);
  return { ...core, isPlain: true, isTranslated: false, reps: { ilir: canonical(ilir.build, value), ulu: canonical(ulu.build, value) } };
};

/** The value a stop asks for ("best": the highest mark below the level's real). */
export const stopValue = ({ square }: Spec, stop: Stop): Q => (stop.kind === "best" ? bestMark(square ?? 2, stop.exp) : stop.value);

/** Is the stop reached at value v? ("best" stops are only reached by a claim.) */
export const stopMet = (spec: Spec, stop: Stop, rational: Q) =>
  match(stop.kind)
    .with("eq", () => qeq(rational, stopValue(spec, stop)))
    .with("le", () => qcmp(rational, stopValue(spec, stop)) <= 0)
    .with("ge", () => qcmp(rational, stopValue(spec, stop)) >= 0)
    .with("best", () => false)
    .exhaustive();

/** Index of the first stop not yet met, starting at `from`. */
export const advance = (spec: Spec, from: number, rational: Q): number =>
  from < spec.stops.length && stopMet(spec, spec.stops[from], rational) ? advance(spec, from + 1, rational) : from;

/** Does a claim at value v finish the "best" stop? */
export const claimRight = (spec: Spec, stop: Stop, rational: Q) => stop.kind === "best" && qeq(rational, stopValue(spec, stop));

export const blemishOf = ({ faults, moves, par, slack }: { readonly faults: number; readonly moves: number; readonly par: number; readonly slack: number }) =>
  2 * faults + Math.max(0, moves - par - slack);

export const starsFor = (blemish: number): 1 | 2 | 3 => match(blemish)
  .returnType<1 | 2 | 3>()
  .when(() => blemish === 0, () => 3)
  .when(() => blemish <= 3, () => 2)
  .otherwise(() => 1);
