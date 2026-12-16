import { join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { IntSlip } from "@/data/schema/integers-lab";
import type { ArfPairDef, ArfTex, ArfTwinOp } from "@/data/schema/arith-reflections-lab";
import { fill } from "./inv-math";
import { childrenOf, encodePair, intN, intRep, natN, num, type ArfNode } from "./arf-sets";
import { layerTex, nodeTex } from "./arf-tex";
import { tau, type ArfBonResult, type ArfSigned } from "./arf-twin-math";

const sig = (x: ArfSigned) => `\\langle ${x.s}, ${x.n} \\rangle`;
const leq = (ok: boolean) => (ok ? "\\leq" : "\\nleq");
const cls = (template: string, x: IntSlip) => fill(template, { a: x.masuk, b: x.keluar });

/** A class builder's working through one representative each (Ulu's rules; Ilir's read word for word alike). */
export function classWorkTex(template: string, op: ArfTwinOp, x: IntSlip, y: IntSlip, out: IntSlip | boolean): string {
  const lhs = (sym: string) => `${cls(template, x)} ${sym} ${cls(template, y)}`;
  return match({ op, out })
    .with({ op: "add" }, () => `${lhs("+")} = ${fill(template, { a: `${x.masuk} + ${y.masuk}`, b: `${x.keluar} + ${y.keluar}` })} = ${cls(template, out as IntSlip)}`)
    .with({ op: "mul" }, () => {
      const a = `${x.masuk} \\cdot ${y.masuk} + ${x.keluar} \\cdot ${y.keluar}`;
      const b = `${x.masuk} \\cdot ${y.keluar} + ${x.keluar} \\cdot ${y.masuk}`;
      return `${lhs("\\times")} = ${fill(template, { a, b })} = ${cls(template, out as IntSlip)}`;
    })
    .with({ op: "leq" }, () => `${lhs(leq(out === true))} \\iff ${x.masuk} + ${y.keluar} ${leq(out === true)} ${x.keluar} + ${y.masuk}`)
    .exhaustive();
}

/** Mang Dullah's working on signed naturals, by cases. */
export function bonWorkTex(x: ArfSigned, y: ArfSigned, r: ArfBonResult): string {
  const lhs = (sym: string) => `${sig(x)} ${sym} ${sig(y)}`;
  return match(r)
    .with({ op: "add" }, (o) => {
      const big = x.n >= y.n ? x : y;
      const small = x.n >= y.n ? y : x;
      const mid = o.rule === "same" ? `\\langle ${x.s}, ${x.n} + ${y.n} \\rangle` : `\\langle ${big.s}, ${big.n} - ${small.n} \\rangle`;
      return `${lhs("+")} = ${mid} = ${sig(o.bon)}`;
    })
    .with({ op: "mul" }, (o) => `${lhs("\\times")} = \\langle ${x.s === y.s ? 0 : 1}, ${x.n} \\cdot ${y.n} \\rangle = ${sig(o.bon)}`)
    .with({ op: "leq" }, (o) => lhs(leq(o.bon)))
    .exhaustive();
}

/** τ carries Ulu's answer to the book: τ([a, b]) = ⟨s, n⟩ (null for ≤, whose answer is yes or no). */
export const tauBonTex = (tex: ArfTex, r: ArfBonResult) =>
  r.op === "leq" ? null : `\\tau\\big(${cls(tex.intClass, r.ulu)}\\big) = ${sig(tau(r.ulu))} = ${sig(r.bon)}`;

const setOf = (def: ArfPairDef, a: number, b: number): ArfNode => ({ kind: "set", members: encodePair(def, natN(a), natN(b)) });

/** τ on one member of Ulu's answer: ⟨a, b⟩ = {{a}, {a, b}} ↦ ‖a, b‖ = {{b}, {a, b}}, a member of Ilir's answer. */
export const tauMirrorTex = (tex: ArfTex, r: IntSlip) =>
  `\\langle ${r.masuk}, ${r.keluar} \\rangle = ${nodeTex(setOf("kuratowski", r.masuk, r.keluar), tex)} \\;\\mapsto\\; \\lVert ${r.masuk}, ${r.keluar} \\rVert = ${nodeTex(setOf("swapped", r.masuk, r.keluar), tex)}`;

/** The integer v as a set: its class, then its first members written out as sets under `def`. */
export function classSetTex(tex: ArfTex, template: string, def: ArfPairDef, v: number) {
  const members = map(childrenOf(num(intN(v)), def).items, (m) => (m.kind === "pair" && m.a.kind === "nat" && m.b.kind === "nat" ? nodeTex(setOf(def, m.a.n, m.b.n), tex) : ""));
  return `${fill(template, intRep(v))} = \\{ ${join(members, ", ")}, \\dots \\}`;
}

/** Ulu's integer v (an infinite class) and the book's ⟨s, n⟩ = {{s}, {s, n}} (a pair with at most two members). */
export const bonSetsTex = (tex: ArfTex, v: number, bon: ArfSigned) => ({
  ulu: layerTex(num(intN(v)), "kuratowski", tex),
  bon: layerTex({ kind: "pair", a: natN(bon.s), b: natN(bon.n) }, "kuratowski", tex),
});
