import { join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { IntSlip } from "@/data/schema/integers-lab";
import type { ArfPairDef, ArfTex, ArfTwinOp } from "@/data/schema/arith-reflections-lab";
import { fill } from "./inv-math";
import { childrenOf, encodePair, intN, intRep, natN, num, type ArfNode } from "./arf-sets";
import { layerTex, nodeTex } from "./arf-tex";
import { tau, type ArfBonResult, type ArfSigned } from "./arf-twin-math";

const sig = ({ s, n }: ArfSigned) => `\\langle ${s}, ${n} \\rangle`;
const leq = (isOk: boolean) => (isOk ? "\\leq" : "\\nleq");
const cls = (template: string, { masuk, keluar }: IntSlip) => fill(template, { a: masuk, b: keluar });

/** A class builder's working through one representative each (Ulu's rules; Ilir's read word for word alike). */
export function classWorkTex(template: string, op: ArfTwinOp, x: IntSlip, y: IntSlip, out: IntSlip | boolean): string {
  const lhs = (sym: string) => `${cls(template, x)} ${sym} ${cls(template, y)}`;
  const isLeq = out === true;
  const answerTex = typeof out === "boolean" ? "" : cls(template, out);
  return match(op)
    .with("add", () => `${lhs("+")} = ${fill(template, { a: `${x.masuk} + ${y.masuk}`, b: `${x.keluar} + ${y.keluar}` })} = ${answerTex}`)
    .with("mul", () => {
      const a = `${x.masuk} \\cdot ${y.masuk} + ${x.keluar} \\cdot ${y.keluar}`;
      const b = `${x.masuk} \\cdot ${y.keluar} + ${x.keluar} \\cdot ${y.masuk}`;
      return `${lhs("\\times")} = ${fill(template, { a, b })} = ${answerTex}`;
    })
    .with("leq", () => `${lhs(leq(isLeq))} \\iff ${x.masuk} + ${y.keluar} ${leq(isLeq)} ${x.keluar} + ${y.masuk}`)
    .exhaustive();
}

/** Mang Dullah's working on signed naturals, by cases. */
export function bonWorkTex(x: ArfSigned, y: ArfSigned, r: ArfBonResult): string {
  const lhs = (sym: string) => `${sig(x)} ${sym} ${sig(y)}`;
  return match(r)
    .with({ op: "add" }, ({ rule, bon }) => {
      const big = x.n >= y.n ? x : y;
      const small = x.n >= y.n ? y : x;
      const mid = rule === "same" ? `\\langle ${x.s}, ${x.n} + ${y.n} \\rangle` : `\\langle ${big.s}, ${big.n} - ${small.n} \\rangle`;
      return `${lhs("+")} = ${mid} = ${sig(bon)}`;
    })
    .with({ op: "mul" }, ({ bon }) => `${lhs("\\times")} = \\langle ${x.s === y.s ? 0 : 1}, ${x.n} \\cdot ${y.n} \\rangle = ${sig(bon)}`)
    .with({ op: "leq" }, ({ bon }) => lhs(leq(bon)))
    .exhaustive();
}

/** τ carries Ulu's answer to the book: τ([a, b]) = ⟨s, n⟩ (null for ≤, whose answer is yes or no). */
export const tauBonTex = ({ intClass }: ArfTex, { op, ulu, bon }: ArfBonResult) =>
  op === "leq" ? null : `\\tau\\big(${cls(intClass, ulu)}\\big) = ${sig(tau(ulu))} = ${sig(bon)}`;

const setOf = (def: ArfPairDef, a: number, b: number): ArfNode => ({ kind: "set", members: encodePair(def, natN(a), natN(b)) });

/** τ on one member of Ulu's answer: ⟨a, b⟩ = {{a}, {a, b}} ↦ ‖a, b‖ = {{b}, {a, b}}, a member of Ilir's answer. */
export const tauMirrorTex = (tex: ArfTex, { masuk, keluar }: IntSlip) =>
  `\\langle ${masuk}, ${keluar} \\rangle = ${nodeTex(setOf("kuratowski", masuk, keluar), tex)} \\;\\mapsto\\; \\lVert ${masuk}, ${keluar} \\rVert = ${nodeTex(setOf("swapped", masuk, keluar), tex)}`;

/** The integer v as a set: its class, then its first members written out as sets under `def`. */
export function classSetTex(tex: ArfTex, template: string, def: ArfPairDef, v: number) {
  const members = map(childrenOf(num(intN(v)), def).items, (node) =>
    match(node)
      .with({ kind: "pair", a: { kind: "nat" }, b: { kind: "nat" } }, ({ a, b }) => nodeTex(setOf(def, a.n, b.n), tex))
      .otherwise(() => "")
  );
  return `${fill(template, intRep(v))} = \\{ ${join(members, ", ")}, \\dots \\}`;
}

/** Ulu's integer v (an infinite class) and the book's ⟨s, n⟩ = {{s}, {s, n}} (a pair with at most two members). */
export const bonSetsTex = (tex: ArfTex, v: number, { s, n }: ArfSigned) => ({
  ulu: layerTex(num(intN(v)), "kuratowski", tex),
  bon: layerTex({ kind: "pair", a: natN(s), b: natN(n) }, "kuratowski", tex),
});
