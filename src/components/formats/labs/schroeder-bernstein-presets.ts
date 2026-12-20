import { find, head, join, map } from "lodash-es";
import type {
  SchroederBernsteinNames,
  SchroederBernsteinPairPreset,
  SchroederBernsteinRoute,
  SchroederBernsteinRuleOption,
} from "@/data/schema/schroder-lab";
import type { SchroederBernsteinLink } from "./schroeder-bernstein-chains";
import { nameOf, texOf, type Element } from "./schroeder-bernstein-math";

const EMPTY_PAIR: SchroederBernsteinPairPreset = {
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

const SAME: SchroederBernsteinRuleOption = { id: "", label: "", rule: { kind: "same" }, why: "" };

export const pairById = ({ pairs }: SchroederBernsteinNames, id: string) =>
  find(pairs, { id }) ?? head(pairs) ?? EMPTY_PAIR;

export const optionById = (options: SchroederBernsteinRuleOption[], id: string) =>
  find(options, { id }) ?? head(options) ?? SAME;

export const routeById = ({ routes }: SchroederBernsteinNames, id: string): SchroederBernsteinRoute | undefined =>
  find(routes, { id }) ?? head(routes);

/** A route's fleets and its two berthings, ready for the chain explorer and the 3D strait. */
export function linkOf(names: SchroederBernsteinNames, route: SchroederBernsteinRoute | undefined) {
  const pair = pairById(names, route?.pairId ?? "");
  const firstOption = optionById(pair.forth, route?.forthId ?? "");
  const secondOption = optionById(pair.back, route?.backId ?? "");
  const link: SchroederBernsteinLink = {
    ternate: pair.ternate,
    tidore: pair.tidore,
    forthRule: firstOption.rule,
    backRule: secondOption.rule,
  };
  return { pair, f: firstOption, g: secondOption, link };
}

/** Boats written as a plain list for the readouts, e.g. "1, 3, 5". */
export const listOf = (boats: Element[]) => join(map(boats, nameOf), ", ");

/** Boats written as a KaTeX set, e.g. `\{1, 3, 5\}`. */
export const setTexOf = (boats: Element[]) => `\\{${join(map(boats, texOf), ", ")}\\}`;
