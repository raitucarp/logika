import { compact, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { ArfPairDef, ArfTex } from "@/data/schema/arith-reflections-lab";
import { fill } from "./inv-math";
import { childrenOf, encodePair, intN, intRep, type ArfNode, type ArfNum } from "./arf-sets";

/** A signed number with a TeX minus sign. */
const signedTex = (v: number) => (v < 0 ? `-${-v}` : String(v));

/** A number by its name: 7, −2_ℤ, 3_ℚ, ½ as \tfrac{1}{2}, √2. */
export const numTex = (n: ArfNum, { intName, ratName }: ArfTex): string =>
  match(n)
    .with({ kind: "nat" }, ({ n }) => String(n))
    .with({ kind: "int" }, ({ v }) => fill(intName, { n: signedTex(v) }))
    .with({ kind: "rat" }, ({ q, p }) =>
      q === 1 ? fill(ratName, { n: signedTex(p) }) : `${p < 0 ? "-" : ""}\\tfrac{${Math.abs(p)}}{${q}}`
    )
    .with({ kind: "real" }, ({ nameTex }) => nameTex)
    .exhaustive();

/** A pair in its definition's own brackets: ⟨a, b⟩, or ‖a, b‖ for the mirrored pairs. */
const pairTex = (a: string, b: string, def: ArfPairDef) =>
  def === "swapped" ? `\\lVert ${a}, ${b} \\rVert` : `\\langle ${a}, ${b} \\rangle`;

/** A node written out: numbers by name, pairs in brackets, finite sets member by member (∅ for the empty set). */
export function nodeTex(node: ArfNode, tex: ArfTex, def: ArfPairDef = "kuratowski"): string {
  return match(node)
    .with({ kind: "num" }, ({ num }) => numTex(num, tex))
    .with({ kind: "pair" }, ({ a, b }) => pairTex(numTex(a, tex), numTex(b, tex), def))
    .with({ kind: "set" }, ({ members }) => (members.length === 0 ? "\\varnothing" : `\\{ ${join(map(members, (m) => nodeTex(m, tex, def)), ", ")} \\}`))
    .exhaustive();
}

/** What a node is by definition: a class, a cut's rule, or the set a pair's definition makes. */
function definitionTex(node: ArfNode, def: ArfPairDef, tex: ArfTex): string | null {
  return match(node)
    .with({ kind: "num" }, ({ num: n }) =>
      match(n)
        .with({ kind: "nat" }, () => null)
        .with({ kind: "int" }, ({ v }) => fill(tex.intClass, intRep(v)))
        .with({ kind: "rat" }, ({ p, q }) => fill(tex.ratClass, { a: numTex(intN(p), tex), b: numTex(intN(q), tex) }))
        .with({ kind: "real" }, ({ ruleTex }) => ruleTex)
        .exhaustive()
    )
    .with({ kind: "pair" }, ({ a, b }) => nodeTex({ kind: "set", members: encodePair(def, a, b) }, tex, def))
    .with({ kind: "set" }, () => null)
    .exhaustive();
}

/** The members as a list, `\{ m₁, m₂, m₃, \dots \}` for an infinite set; null when the definition already lists them. */
function membersTex(node: ArfNode, def: ArfPairDef, tex: ArfTex): string | null {
  if (node.kind !== "num") return null;
  const kids = childrenOf(node, def);
  if (kids.items.length === 0) return null;
  return `\\{ ${join(map(kids.items, (m) => nodeTex(m, tex, def)), ", ")}${kids.hasMore ? ", \\dots" : ""} \\}`;
}

/** One layer's whole line: name = definition = members, e.g. −2_ℤ = [0, 2]_∼ = {⟨0, 2⟩, ⟨1, 3⟩, ⟨2, 4⟩, …}. */
export const layerTex = (node: ArfNode, def: ArfPairDef, tex: ArfTex) =>
  join(compact([nodeTex(node, tex, def), definitionTex(node, def, tex), membersTex(node, def, tex)]), " = ");
