import { type Pair } from "./operations-relation-math";
import type { PropertiesArrow } from "@/data/schema/properties-lab";
import type { Route } from "./operations-relation-math";

export interface CreateProductItemInput {
  pair: PropertiesArrow;
  via: Route[];
}

export interface BenchInput {
  readonly domain: string[];
  /** KaTeX names of the subsets chosen for restriction and application. */
  readonly setTex: { restrict: string; image: string };
  readonly firstRelation: Pair[];
  readonly secondRelation: Pair[];
  readonly restrictionSet: string[];
  readonly applicationSet: string[];
}

export type WhyFunction = (arrow: Pair) => string;
