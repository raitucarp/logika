import { filter, map } from "lodash-es";
import { match } from "ts-pattern";
import type { OpsLoomConfig, OpsRelationNames } from "@/data/schema/operations-lab";
import type { LoomMode } from "./ops-loom-motion";
import { converse, fillTemplate, pairsTex, product, routes, type Pair } from "./ops-relation-math";

export interface LoomReadout {
  /** The note explaining the mode. */
  note: string;
  /** KaTeX of the woven result, or `null` in the base mode. */
  resultTex: string | null;
  /** One sentence per rope flipped or per route joined (from the picked post only, if any). */
  lines: string[];
}

interface ReadoutInput {
  config: OpsLoomConfig;
  names: OpsRelationNames;
  domain: string[];
  r: Pair[];
  s: Pair[];
  picked: string | null;
}

const fromPicked = <T extends { x: string }>(list: T[], picked: string | null) => filter(list, (w) => picked === null || w.x === picked);

function productReadout({ config, names, domain, r, s, picked }: ReadoutInput, order: "rs" | "sr"): LoomReadout {
  const [first, second] = order === "rs" ? [r, s] : [s, r];
  const [firstName, secondName] = order === "rs" ? [names.first, names.second] : [names.second, names.first];
  const tex = order === "rs" ? config.productRSTex : config.productSRTex;
  return {
    note: order === "rs" ? config.productRSNote : config.productSRNote,
    resultTex: `${tex} = ${pairsTex(product(domain, first, second))}`,
    lines: map(fromPicked(routes(first, second), picked), (w) =>
      fillTemplate(config.routeTemplate, { x: w.x, y: w.y, z: w.z, first: firstName, second: secondName })
    ),
  };
}

/** What the panel under the loom says for the current mode and picked post. */
export function loomReadout(mode: LoomMode, input: ReadoutInput): LoomReadout {
  const { config, domain, r, picked } = input;
  return match(mode)
    .with("base", () => ({ note: config.baseNote, resultTex: null, lines: [] }))
    .with("converse", () => ({
      note: config.converseNote,
      resultTex: `${config.converseTex} = ${pairsTex(converse(domain, r))}`,
      lines: map(
        filter(r, ([x, y]) => picked === null || x === picked || y === picked),
        ([x, y]) => fillTemplate(config.flipTemplate, { x, y })
      ),
    }))
    .with("productRS", () => productReadout(input, "rs"))
    .with("productSR", () => productReadout(input, "sr"))
    .exhaustive();
}
