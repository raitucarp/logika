import { filter, map } from "lodash-es";
import { match } from "ts-pattern";
import type { OperationsLoomConfiguration, OperationsRelationNames } from "@/data/schema/operations-lab";
import type { LoomMode } from "./operations-loom-motion";
import { converse, fillTemplate, pairsTex, product, routes, type Pair } from "./operations-relation-math";
import type { Route } from "./operations-relation-math";
import type { PropertiesArrow } from "@/data/schema/properties-lab";

export interface LoomReadout {
  /** The note explaining the mode. */
  readonly note: string;
  /** KaTeX of the woven result, or `null` in the base mode. */
  readonly resultTex: string | null;
  /** One sentence per rope flipped or per route joined (from the picked post only, if any). */
  readonly lines: string[];
}

interface ReadoutInput {
  readonly configuration: OperationsLoomConfiguration;
  readonly names: OperationsRelationNames;
  readonly domain: string[];
  readonly firstRelation: Pair[];
  readonly secondRelation: Pair[];
  readonly picked: string | null;
}

const fromPicked = <Value extends { x: string }>(list: Value[], picked: string | null) => {
  const startsAtPicked = ({ x }: Value) => picked === null || x === picked;
  return filter(list, startsAtPicked);
};

type Order = "rs" | "sr";

function productReadout(
  { configuration, names, domain, firstRelation, secondRelation, picked }: ReadoutInput,
  order: Order
): LoomReadout {
  const [first, second] = order === "rs" ? [firstRelation, secondRelation] : [secondRelation, firstRelation];
  const [firstName, secondName] = order === "rs" ? [names.first, names.second] : [names.second, names.first];
  const tex = order === "rs" ? configuration.productFirstSecondTex : configuration.productSecondFirstTex;
  const describeRoute = ({ x, y, z }: Route) =>
    fillTemplate(configuration.routeTemplate, { x, y, z, first: firstName, second: secondName });
  return {
    note: order === "rs" ? configuration.productFirstSecondNote : configuration.productSecondFirstNote,
    resultTex: `${tex} = ${pairsTex(product(domain, first, second))}`,
    lines: map(fromPicked(routes(first, second), picked), describeRoute),
  };
}

/** What the panel under the loom says for the current mode and picked post. */
export function loomReadout(mode: LoomMode, input: ReadoutInput): LoomReadout {
  const { configuration, domain, firstRelation, picked } = input;
  const whenBase = () => ({ note: configuration.baseNote, resultTex: null, lines: [] });
  const whenConverse = () => {
    const touchesPicked = ([x, y]: PropertiesArrow) => picked === null || x === picked || y === picked;
    const describeFlip = ([x, y]: PropertiesArrow) => fillTemplate(configuration.flipTemplate, { x, y });
    return {
      note: configuration.converseNote,
      resultTex: `${configuration.converseTex} = ${pairsTex(converse(domain, firstRelation))}`,
      lines: map(filter(firstRelation, touchesPicked), describeFlip),
    };
  };
  const whenFirstThenSecond = () => productReadout(input, "rs");
  const whenSecondThenFirst = () => productReadout(input, "sr");
  return match(mode)
    .with("base", whenBase)
    .with("converse", whenConverse)
    .with("productRS", whenFirstThenSecond)
    .with("productSR", whenSecondThenFirst)
    .exhaustive();
}
