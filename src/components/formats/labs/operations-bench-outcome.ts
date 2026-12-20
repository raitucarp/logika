import { isEmpty, map } from "lodash-es";
import { match } from "ts-pattern";
import type { OperationsOperationCopy, OperationsOperationId } from "@/data/schema/operations-lab";
import type { GraphFocus } from "./prop-witness";
import {
  arrowsFrom,
  converse,
  fillTemplate,
  image,
  membersTex,
  pairKey,
  pairsTex,
  productWitnesses,
  restrict,
  restrictCut,
  type Pair,
} from "./operations-relation-math";
import type { PropertiesArrow } from "@/data/schema/properties-lab";
import type { Route } from "./operations-relation-math";
import type { BenchInput, CreateProductItemInput, WhyFunction } from "./operations-bench-outcome-types";
import { pairTex } from "./operations-bench-outcome-helpers";

/** One output of an operation and the sentences saying which input arrows produced it. */
export interface BenchItem {
  readonly key: string;
  /** KaTeX of the output: a pair or a member. */
  readonly tex: string;
  /** The output pair, for spotlighting it on the result graph (absent for members of R[C]). */
  readonly pair: Pair | null;
  readonly lines: string[];
}

export interface BenchOutcome {
  /** The arrows drawn on the result graph. */
  readonly drawn: Pair[];
  /** Spotlight on the result graph (ghosts for cut arrows, witnesses for R[C]). */
  readonly focus: GraphFocus | null;
  /** True when the outcome is a relation (shown on the grid too), false for the set R[C]. */
  readonly isRelation: boolean;
  /** KaTeX lines: the chosen subset (if any) and the result. */
  readonly texLines: string[];
  readonly items: BenchItem[];
  readonly isEmptyResult: boolean;
}

const pairItems = (pairs: Pair[], why: WhyFunction): BenchItem[] => {
  const createPairItem = (pair: PropertiesArrow) => ({
    key: pairKey(pair),
    tex: pairTex(pair),
    pair,
    lines: [why(pair)],
  });
  return map(pairs, createPairItem);
};

function productOutcome(
  copy: OperationsOperationCopy,
  { domain }: BenchInput,
  first: Pair[],
  second: Pair[]
): BenchOutcome {
  const found = productWitnesses(domain, first, second);
  const drawn = map(found, "pair");
  const createProductItem = ({ pair, via }: CreateProductItemInput) => {
    const explainRoute = ({ x, y, z }: Route) => fillTemplate(copy.whyTemplate, { x, y, z });
    return {
      key: pairKey(pair),
      tex: pairTex(pair),
      pair,
      lines: map(via, explainRoute),
    };
  };
  return {
    drawn,
    focus: null,
    isRelation: true,
    texLines: [`${copy.resultTex} = ${pairsTex(drawn)}`],
    items: map(found, createProductItem),
    isEmptyResult: isEmpty(drawn),
  };
}

/** Applies one operation of the bench to R (and S), keeping track of which arrows made each output. */
export function benchOutcome(
  id: OperationsOperationId,
  copy: OperationsOperationCopy,
  input: BenchInput
): BenchOutcome {
  const { domain, firstRelation, secondRelation, restrictionSet, applicationSet, setTex } = input;
  const whenConverse = () => {
    const drawn = converse(domain, firstRelation);
    const explainConversePair = ([y, x]: PropertiesArrow) => fillTemplate(copy.whyTemplate, { x, y });
    return {
      drawn,
      focus: null,
      isRelation: true,
      texLines: [`${copy.resultTex} = ${pairsTex(drawn)}`],
      items: pairItems(drawn, explainConversePair),
      isEmptyResult: isEmpty(drawn),
    };
  };
  const whenRestrict = () => {
    const drawn = restrict(domain, firstRelation, restrictionSet);
    const cut = restrictCut(firstRelation, restrictionSet);
    const explainRestrictedPair = ([x, y]: PropertiesArrow) => fillTemplate(copy.whyTemplate, { x, y });
    return {
      drawn,
      focus: isEmpty(cut) ? null : { present: [], missing: cut, isHolding: true },
      isRelation: true,
      texLines: [`${setTex.restrict} = ${membersTex(restrictionSet)}`, `${copy.resultTex} = ${pairsTex(drawn)}`],
      items: pairItems(drawn, explainRestrictedPair),
      isEmptyResult: isEmpty(drawn),
    };
  };
  const whenImage = () => {
    const used = arrowsFrom(firstRelation, applicationSet);
    const found = image(domain, firstRelation, applicationSet);
    const createImageItem = (y: string) => {
      const endsAtMember = ([, to]: PropertiesArrow) => to === y;
      const explainImageArrow = ([x]: PropertiesArrow) => fillTemplate(copy.whyTemplate, { x, y });
      return {
        key: y,
        tex: y,
        pair: null,
        lines: map(used.filter(endsAtMember), explainImageArrow),
      };
    };
    return {
      drawn: firstRelation,
      focus: { present: used, missing: [], isHolding: false },
      isRelation: false,
      texLines: [`${setTex.image} = ${membersTex(applicationSet)}`, `${copy.resultTex} = ${membersTex(found)}`],
      items: map(found, createImageItem),
      isEmptyResult: isEmpty(found),
    };
  };
  const whenFirstThenSecond = () => productOutcome(copy, input, firstRelation, secondRelation);
  const whenSecondThenFirst = () => productOutcome(copy, input, secondRelation, firstRelation);
  return match(id)
    .with("converse", whenConverse)
    .with("restrict", whenRestrict)
    .with("image", whenImage)
    .with("productRS", whenFirstThenSecond)
    .with("productSR", whenSecondThenFirst)
    .exhaustive();
}
