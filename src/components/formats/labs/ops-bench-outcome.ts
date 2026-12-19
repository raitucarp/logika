import { isEmpty, map } from "lodash-es";
import { match } from "ts-pattern";
import type { OpsOperationCopy, OpsOperationId } from "@/data/schema/operations-lab";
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
} from "./ops-relation-math";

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

interface BenchInput {
  readonly domain: string[];
  /** KaTeX names of the subsets chosen for restriction and application. */
  readonly setTex: { restrict: string; image: string };
  readonly r: Pair[];
  readonly s: Pair[];
  readonly b: string[];
  readonly c: string[];
}

const pairTex = ([x, y]: Pair) => `\\langle ${x}, ${y} \\rangle`;

const pairItems = (pairs: Pair[], why: (p: Pair) => string): BenchItem[] =>
  map(pairs, (p) => ({ key: pairKey(p), tex: pairTex(p), pair: p, lines: [why(p)] }));

function productOutcome(copy: OpsOperationCopy, { domain }: BenchInput, first: Pair[], second: Pair[]): BenchOutcome {
  const found = productWitnesses(domain, first, second);
  const drawn = map(found, "pair");
  return {
    drawn,
    focus: null,
    isRelation: true,
    texLines: [`${copy.resultTex} = ${pairsTex(drawn)}`],
    items: map(found, ({ pair, via }) => ({
      key: pairKey(pair),
      tex: pairTex(pair),
      pair,
      lines: map(via, ({ x, y, z }) => fillTemplate(copy.whyTemplate, { x, y, z })),
    })),
    isEmptyResult: isEmpty(drawn),
  };
}

/** Applies one operation of the bench to R (and S), keeping track of which arrows made each output. */
export function benchOutcome(id: OpsOperationId, copy: OpsOperationCopy, input: BenchInput): BenchOutcome {
  const { domain, r, s, b, c, setTex } = input;
  return match(id)
    .with("converse", () => {
      const drawn = converse(domain, r);
      return {
        drawn,
        focus: null,
        isRelation: true,
        texLines: [`${copy.resultTex} = ${pairsTex(drawn)}`],
        items: pairItems(drawn, ([y, x]) => fillTemplate(copy.whyTemplate, { x, y })),
        isEmptyResult: isEmpty(drawn),
      };
    })
    .with("restrict", () => {
      const drawn = restrict(domain, r, b);
      const cut = restrictCut(r, b);
      return {
        drawn,
        focus: isEmpty(cut) ? null : { present: [], missing: cut, isHolding: true },
        isRelation: true,
        texLines: [`${setTex.restrict} = ${membersTex(b)}`, `${copy.resultTex} = ${pairsTex(drawn)}`],
        items: pairItems(drawn, ([x, y]) => fillTemplate(copy.whyTemplate, { x, y })),
        isEmptyResult: isEmpty(drawn),
      };
    })
    .with("image", () => {
      const used = arrowsFrom(r, c);
      const found = image(domain, r, c);
      return {
        drawn: r,
        focus: { present: used, missing: [], isHolding: false },
        isRelation: false,
        texLines: [`${setTex.image} = ${membersTex(c)}`, `${copy.resultTex} = ${membersTex(found)}`],
        items: map(found, (y) => ({
          key: y,
          tex: y,
          pair: null,
          lines: map(
            used.filter(([, to]) => to === y),
            ([x]) => fillTemplate(copy.whyTemplate, { x, y })
          ),
        })),
        isEmptyResult: isEmpty(found),
      };
    })
    .with("productRS", () => productOutcome(copy, input, r, s))
    .with("productSR", () => productOutcome(copy, input, s, r))
    .exhaustive();
}
