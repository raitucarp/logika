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
  reps: Record<BankId, Rep>;
  /** The number-only view ("forgetting the builds"). */
  plain: boolean;
  /** The waiting pempek has been translated for the banks without ℕ. */
  translated: boolean;
  /** Levers already used in the built view (sorted). */
  used: number[];
}

export function initCore(spec: Spec): Core {
  const start = (b: BankId): Rep => spec[b].start ?? canonical(spec[b].build, spec.start);
  return { reps: { ilir: start("ilir"), ulu: start("ulu") }, plain: false, translated: false, used: [] };
}

/** The number both rafts float at (read from Ilir: they always agree). */
export const valueNow = (spec: Spec, core: Core): Q => valueOf(spec.ilir.build, core.reps.ilir);

export const opOf = (m: MoveSpec): Op =>
  match(m)
    .with({ op: "pempek" }, (x) => ({ op: "add" as const, by: [x.n, 1] as Q }))
    .with({ op: "add" }, (x) => ({ op: "add" as const, by: x.by as Q }))
    .with({ op: "mul" }, (x) => ({ op: "mul" as const, by: x.by as Q }))
    .with({ op: "neg" }, () => ({ op: "neg" as const }))
    .with({ op: "ringkas" }, () => ({ op: "ringkas" as const }))
    .exhaustive();

/** Banks that need the pempek translated before they can take it. */
export const needsTranslation = (spec: Spec) => filter(BANKS, (b) => !holdsNat(spec[b].build));

export type Outcome =
  | { kind: "ok"; core: Core }
  | { kind: "full"; bank: BankId; rep: Rep }
  | { kind: "raw"; bank: BankId }
  | { kind: "none"; bank: BankId };

/** Press lever i. */
export function press(spec: Spec, core: Core, i: number): Outcome {
  const m = spec.moves[i];
  const raw = m.op === "pempek" && !core.plain && !core.translated ? needsTranslation(spec)[0] : undefined;
  if (raw) return { kind: "raw", bank: raw };
  const op = opOf(m);
  const next = map(BANKS, (b) => {
    const build = spec[b].build;
    const rep = core.plain ? canonical(build, valueApply(valueOf(build, core.reps[b]), op)) : applyOp(build, core.reps[b], op);
    return { b, rep, full: !!rep && !core.plain && spec[b].cap !== undefined && loadOf(build, rep) > (spec[b].cap ?? 0) };
  });
  const none = find(next, (n) => !n.rep);
  if (none) return { kind: "none", bank: none.b };
  const full = find(next, "full");
  if (full?.rep) return { kind: "full", bank: full.b, rep: full.rep };
  const track = !core.plain && m.op !== "ringkas";
  return {
    kind: "ok",
    core: {
      reps: { ilir: next[0].rep as Rep, ulu: next[1].rep as Rep },
      plain: core.plain,
      translated: m.op === "pempek" ? false : core.translated,
      used: track ? sortBy(union(core.used, [i])) : core.used,
    },
  };
}

/** Is there anything to translate right now? */
export const canTranslate = (spec: Spec, core: Core) =>
  !core.plain && !core.translated && needsTranslation(spec).length > 0 && spec.moves.some((m) => m.op === "pempek");

export const translate = (core: Core): Core => ({ ...core, translated: true });

/** Levers that must be tried in the built view before the number-only view opens. */
export const toVerify = (spec: Spec) => filter(range(spec.moves.length), (i) => spec.moves[i].op !== "ringkas");

export const verified = (spec: Spec, core: Core) => every(toVerify(spec), (i) => core.used.includes(i));

export const canForget = (spec: Spec, core: Core) =>
  !core.plain && (spec.forget === "open" || (spec.forget === "verify" && verified(spec, core)));

/** Forget the builds: both rafts keep only their numbers (plainest records). */
export const forget = (spec: Spec, core: Core): Core => {
  const v = valueNow(spec, core);
  return { ...core, plain: true, translated: false, reps: { ilir: canonical(spec.ilir.build, v), ulu: canonical(spec.ulu.build, v) } };
};

/** The value a stop asks for ("best": the highest mark below the level's real). */
export const stopValue = (spec: Spec, stop: Stop): Q => (stop.kind === "best" ? bestMark(spec.square ?? 2, stop.exp) : (stop.value as Q));

/** Is the stop reached at value v? ("best" stops are only reached by a claim.) */
export const stopMet = (spec: Spec, stop: Stop, v: Q) =>
  match(stop.kind)
    .with("eq", () => qeq(v, stopValue(spec, stop)))
    .with("le", () => qcmp(v, stopValue(spec, stop)) <= 0)
    .with("ge", () => qcmp(v, stopValue(spec, stop)) >= 0)
    .with("best", () => false)
    .exhaustive();

/** Index of the first stop not yet met, starting at `from`. */
export const advance = (spec: Spec, from: number, v: Q): number =>
  from < spec.stops.length && stopMet(spec, spec.stops[from], v) ? advance(spec, from + 1, v) : from;

/** Does a claim at value v finish the "best" stop? */
export const claimRight = (spec: Spec, stop: Stop, v: Q) => stop.kind === "best" && qeq(v, stopValue(spec, stop));

export const blemishOf = (s: { faults: number; moves: number; par: number; slack: number }) =>
  2 * s.faults + Math.max(0, s.moves - s.par - s.slack);

export const starsFor = (blemish: number): 1 | 2 | 3 => (blemish === 0 ? 3 : blemish <= 3 ? 2 : 1);
