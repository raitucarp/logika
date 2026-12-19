import { match } from "ts-pattern";
import type { IntSlip } from "@/data/schema/integers-lab";
import type { ArfTwinOp } from "@/data/schema/arith-reflections-lab";
import { addSlips, balanceOf, leqSlips, mulSlips, slip } from "./int-math";
import { intN, nodeKey, num } from "./arf-sets";

/**
 * Rival constructions of ℤ. Tukang Ulu builds an integer as a class [a, b] of ordinary pairs of naturals (the
 * chapter's way; computed here through one representative ⟨a, b⟩). Tukang Ilir does word for word the same with
 * mirrored pairs ‖a, b‖ = {{b}, {a, b}}. Mang Dullah's bon book writes a signed natural ⟨s, n⟩, with s = 0 for
 * "simpan" (plus), s = 1 for "bon" (minus), and no ⟨1, 0⟩ (there is one zero). τ translates Ulu's into each rival's.
 */
export interface ArfSigned {
  readonly s: 0 | 1;
  readonly n: number;
}

/** Ilir's integer for v: ⟨0, v⟩ or ⟨1, −v⟩. */
export const signedOf = (v: number): ArfSigned => (v < 0 ? { s: 1, n: -v } : { s: 0, n: v });

/** The value an Ilir integer stands for (only to name things on screen). */
export const valueOfSigned = ({ s, n }: ArfSigned) => (s === 1 ? -n : n);

/** A representative of Ulu's class for v, shifted k places along the class: ⟨max(v, 0) + k, max(−v, 0) + k⟩. */
export const repOf = (v: number, k = 0): IntSlip => slip(Math.max(v, 0) + k, Math.max(-v, 0) + k);

/** τ([a, b]) = ⟨0, a − b⟩ when a ≥ b, else ⟨1, b − a⟩: only subtractions that stay in ℕ. */
export const tau = ({ masuk, keluar }: IntSlip): ArfSigned => (masuk >= keluar ? { s: 0, n: masuk - keluar } : { s: 1, n: keluar - masuk });

/** No minus zero: ⟨1, 0⟩ becomes ⟨0, 0⟩. */
const tidy = (x: ArfSigned): ArfSigned => (x.n === 0 ? { s: 0, n: 0 } : x);

/** Which case of Ilir's rule for + applies. */
export type ArfAddCase = "same" | "diff";

/** Ilir's sum: same signs add the sizes; different signs take the smaller size from the larger, with its sign. */
export function signedAdd(x: ArfSigned, y: ArfSigned): { out: ArfSigned; rule: ArfAddCase } {
  if (x.s === y.s) return { out: tidy({ s: x.s, n: x.n + y.n }), rule: "same" };
  const out = x.n >= y.n ? { s: x.s, n: x.n - y.n } : { s: y.s, n: y.n - x.n };
  return { out: tidy(out), rule: "diff" };
}

/** Ilir's product: the signs combine (same → plus, different → minus), the sizes multiply. */
export const signedMul = ({ s, n }: ArfSigned, y: ArfSigned): ArfSigned => tidy({ s: s === y.s ? 0 : 1, n: n * y.n });

/** Ilir's order: plus against plus by size, minus against minus by size reversed, every minus below every plus. */
export const signedLeq = ({ s, n }: ArfSigned, y: ArfSigned): boolean =>
  match([s, y.s] as const)
    .with([0, 0], () => n <= y.n)
    .with([1, 1], () => y.n <= n)
    .with([1, 0], () => true)
    .with([0, 1], () => false)
    .exhaustive();

export const sameSigned = ({ s, n }: ArfSigned, y: ArfSigned) => s === y.s && n === y.n;

/** One calculation done by Ulu and by Mang Dullah's bon book, and whether τ carries Ulu's answer to the book's. */
export type ArfBonResult =
  | { op: "add" | "mul"; ulu: IntSlip; bon: ArfSigned; rule: ArfAddCase | null; isAgreed: boolean }
  | { op: "leq"; ulu: boolean; bon: boolean; isAgreed: boolean };

export function runBon(op: ArfTwinOp, x: IntSlip, y: IntSlip): ArfBonResult {
  const tx = tau(x);
  const ty = tau(y);
  return match(op)
    .with("add", (o) => {
      const ulu = addSlips(x, y);
      const bon = signedAdd(tx, ty);
      return { op: o, ulu, bon: bon.out, rule: bon.rule, isAgreed: sameSigned(tau(ulu), bon.out) };
    })
    .with("mul", (o) => {
      const ulu = mulSlips(x, y);
      const bon = signedMul(tx, ty);
      return { op: o, ulu, bon, rule: null, isAgreed: sameSigned(tau(ulu), bon) };
    })
    .with("leq", (o) => {
      const isUluLeq = leqSlips(x, y);
      const isBonLeq = signedLeq(tx, ty);
      return { op: o, ulu: isUluLeq, bon: isBonLeq, isAgreed: isUluLeq === isBonLeq };
    })
    .exhaustive();
}

/** A rational of the chapter by one representative ⟨num, den⟩ of integers (den > 0). */
export interface ArfRatRep {
  readonly a: number;
  readonly b: number;
}

/** n_ℚ = [n_ℤ, 1_ℤ]; [a, b] + [c, d] = [ad + bc, bd]; [a, b] × [c, d] = [ac, bd]; [a, b] ≤ [c, d] iff ad ≤ bc. */
export const ratOf = (n: number): ArfRatRep => ({ a: n, b: 1 });
export const ratAdd = ({ a, b }: ArfRatRep, y: ArfRatRep): ArfRatRep => ({ a: a * y.b + b * y.a, b: b * y.b });
export const ratMul = ({ a, b }: ArfRatRep, y: ArfRatRep): ArfRatRep => ({ a: a * y.a, b: b * y.b });
export const ratLeq = ({ a, b }: ArfRatRep, y: ArfRatRep) => a * y.b <= b * y.a;
/** Same rational: a × d = b × c. */
export const ratSame = ({ a, b }: ArfRatRep, y: ArfRatRep) => a * y.b === b * y.a;

/** Ulu's and Ilir's working on the same representatives (their rules read alike), and whether τ joins the answers. */
export type ArfMirrorResult =
  | { op: "add" | "mul"; ulu: IntSlip; ilir: IntSlip; isAgreed: boolean }
  | { op: "leq"; ulu: boolean; ilir: boolean; isAgreed: boolean };

/**
 * τ swaps the two entries of every pair in a class: it sends Ulu's class of value v to {⟨b, a⟩ | a − b = v}, which
 * is Ulu's class −v, and that is exactly the set Ilir's class v is (‖a, b‖ = ⟨b, a⟩). Checked on the sets' keys.
 */
const tauMirrorAgrees = (ulu: IntSlip, ilir: IntSlip) =>
  nodeKey(num(intN(-balanceOf(ulu) + 0)), "kuratowski") === nodeKey(num(intN(balanceOf(ilir))), "swapped");

export function runMirror(op: ArfTwinOp, x: IntSlip, y: IntSlip): ArfMirrorResult {
  return match(op)
    .with("add", (o) => {
      const ulu = addSlips(x, y);
      const ilir = addSlips(x, y);
      return { op: o, ulu, ilir, isAgreed: tauMirrorAgrees(ulu, ilir) };
    })
    .with("mul", (o) => {
      const ulu = mulSlips(x, y);
      const ilir = mulSlips(x, y);
      return { op: o, ulu, ilir, isAgreed: tauMirrorAgrees(ulu, ilir) };
    })
    .with("leq", (o) => {
      const isUluLeq = leqSlips(x, y);
      const isIlirLeq = leqSlips(x, y);
      return { op: o, ulu: isUluLeq, ilir: isIlirLeq, isAgreed: isUluLeq === isIlirLeq };
    })
    .exhaustive();
}
