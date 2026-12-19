import type { ArfTex } from "@/data/schema/arith-reflections-lab";
import { fill } from "./inv-math";
import { intN, num, ratN } from "./arf-sets";
import { layerTex, numTex } from "./arf-tex";
import { ratAdd, ratLeq, ratMul, ratOf } from "./arf-twin-math";

const leq = (isOk: boolean) => (isOk ? "\\leq" : "\\nleq");

/** The four objects that stand for the natural n: n, n_ℤ, n_ℚ, n_ℝ (built with the ordinary pairs). */
export const zerosTex = (tex: ArfTex, n: number) => [
  String(n),
  layerTex(num(intN(n)), "kuratowski", tex),
  layerTex(num(ratN(n, 1)), "kuratowski", tex),
  `${fill(tex.realNameOf, { n })} = ${fill(tex.realOf, { n: numTex(ratN(n, 1), tex) })}`,
];

/** The embedding n ↦ n_ℚ keeps sums, products and order: each pair of lines, computed in ℕ first, then in ℚ. */
export function embedTex(tex: ArfTex, m: number, n: number) {
  const z = (k: number | string) => fill(tex.intName, { n: k });
  const q = (k: number | string) => fill(tex.ratName, { n: k });
  const rc = (a: string, b: string) => fill(tex.ratClass, { a, b });
  const value = (r: { readonly a: number; readonly b: number }) => `${rc(z(r.a), z(r.b))} = ${numTex(ratN(r.a, r.b), tex)}`;
  const lhs = (sym: string) => `${q(m)} ${sym} ${q(n)} = ${rc(z(m), z(1))} ${sym} ${rc(z(n), z(1))}`;
  const one = `${z(1)} \\times ${z(1)}`;
  const isOk = ratLeq(ratOf(m), ratOf(n));
  return {
    add: [
      `${q(`(${m} + ${n})`)} = ${q(m + n)}`,
      `${lhs("+")} = ${rc(`${z(m)} \\times ${z(1)} + ${z(1)} \\times ${z(n)}`, one)} = ${value(ratAdd(ratOf(m), ratOf(n)))}`,
    ],
    mul: [
      `${q(`(${m} \\times ${n})`)} = ${q(m * n)}`,
      `${lhs("\\times")} = ${rc(`${z(m)} \\times ${z(n)}`, one)} = ${value(ratMul(ratOf(m), ratOf(n)))}`,
    ],
    leq: [
      `${m} ${leq(m <= n)} ${n}`,
      `${q(m)} ${leq(isOk)} ${q(n)} \\iff ${z(m)} \\times ${z(1)} ${leq(isOk)} ${z(1)} \\times ${z(n)}`,
    ],
  };
}
