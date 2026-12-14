import { find, head, join, map } from "lodash-es";
import type { SbnNames, SbnPairPreset, SbnRoute, SbnRuleOption } from "@/data/schema/schroder-lab";
import type { SbnLink } from "./sbn-chains";
import { nameOf, texOf, type Elem } from "./sbn-math";

const EMPTY_PAIR: SbnPairPreset = {
  id: "",
  label: "",
  ternate: { kind: "finite", size: 1 },
  tidore: { kind: "finite", size: 1 },
  ternateTex: "A",
  tidoreTex: "B",
  forth: [],
  back: [],
  window: 1,
  note: "",
};

const SAME: SbnRuleOption = { id: "", label: "", rule: { kind: "same" }, why: "" };

export const pairById = (names: SbnNames, id: string) => find(names.pairs, { id }) ?? head(names.pairs) ?? EMPTY_PAIR;

export const optionById = (options: SbnRuleOption[], id: string) => find(options, { id }) ?? head(options) ?? SAME;

export const routeById = (names: SbnNames, id: string): SbnRoute | undefined => find(names.routes, { id }) ?? head(names.routes);

/** A route's fleets and its two berthings, ready for the chain explorer and the 3D strait. */
export function linkOf(names: SbnNames, route: SbnRoute | undefined) {
  const pair = pairById(names, route?.pairId ?? "");
  const f = optionById(pair.forth, route?.forthId ?? "");
  const g = optionById(pair.back, route?.backId ?? "");
  const link: SbnLink = { ternate: pair.ternate, tidore: pair.tidore, f: f.rule, g: g.rule };
  return { pair, f, g, link };
}

/** Boats written as a plain list for the readouts, e.g. "1, 3, 5". */
export const listOf = (boats: Elem[]) => join(map(boats, nameOf), ", ");

/** Boats written as a KaTeX set, e.g. `\{1, 3, 5\}`. */
export const setTexOf = (boats: Elem[]) => `\\{${join(map(boats, texOf), ", ")}\\}`;
