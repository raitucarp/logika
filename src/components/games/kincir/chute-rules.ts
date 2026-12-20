import { difference, filter, find, includes, map, reduce, some, uniq } from "lodash-es";
import type { BuildRound, ChuteSpecification } from "./types";

type Check = () => RunVerdict | null;

/**
 * Pure rules of the mill. A chute layout is a relation (a list of pairs
 * ⟨sack, basket⟩); it is a function when every sack has exactly one chute.
 * A run is judged in the order the concept asks: no value, two values, the
 * wrong value, then the basket rules (codomain versus range).
 */
export type Chute = ChuteSpecification;

export const sameChute = (chute: Chute, chuteSpecification: Chute) =>
  chute[0] === chuteSpecification[0] && chute[1] === chuteSpecification[1];

export const outOf = (layout: Chute[], sack: string) => {
  const isChuteSackOfSack = ([chuteSack]: ChuteSpecification) => chuteSack === sack;
  const readBasket = ([, basket]: ChuteSpecification) => basket;
  return map(filter(layout, isChuteSackOfSack), readBasket);
};

export const hasChute = (layout: Chute[], chute: Chute) => {
  const matchesChute = (chuteSpecification: ChuteSpecification) => sameChute(chute, chuteSpecification);
  return some(layout, matchesChute);
};

export const toggleChute = (layout: Chute[], chute: Chute) => {
  const differsFromChute = (chuteSpecification: ChuteSpecification) => !sameChute(chute, chuteSpecification);
  return hasChute(layout, chute) ? filter(layout, differsFromChute) : [...layout, chute];
};

export type RunVerdict =
  | { readonly kind: "ok"; readonly filled: string[] }
  | { readonly kind: "none"; readonly sacks: string[] }
  | { readonly kind: "split"; readonly sack: string; readonly baskets: string[] }
  | { readonly kind: "wrong"; readonly sack: string; readonly got: string; readonly want: string[] }
  | { readonly kind: "filled"; readonly basket: string }
  | { readonly kind: "unused"; readonly baskets: string[] };

/** The baskets a card lets a sack go to (a card naming several baskets for one sack, without `choose`, allows none). */
export const allowed = (buildRound: BuildRound, sack: string) => {
  const want = buildRound.want[sack] ?? [];
  return buildRound.choose || want.length === 1 ? want : [];
};

const keepFirstVerdict = (got: RunVerdict | null, check: Check) => got ?? check();

export function judgeRun(buildRound: BuildRound, layout: Chute[]): RunVerdict {
  const { sacks, want, empty, full } = buildRound;
  const outs = (text: string) => outOf(layout, text);
  const value = (text: string) => outs(text)[0] ?? "";
  const filled = () => uniq(map(sacks, value));
  const checks: (() => RunVerdict | null)[] = [
    () => {
      const isLengthOfZero = (sack: string) => outs(sack).length === 0;
      const none = filter(sacks, isLengthOfZero);
      return none.length ? { kind: "none", sacks: none } : null;
    },
    () => {
      const isLengthAboveOne = (sack: string) => outs(sack).length > 1;
      const sack = find(sacks, isLengthAboveOne);
      return sack ? { kind: "split", sack, baskets: outs(sack) } : null;
    },
    () => {
      const hasDisallowedValue = (sack: string) => !includes(allowed(buildRound, sack), value(sack));
      const sack = find(sacks, hasDisallowedValue);
      return sack ? { kind: "wrong", sack, got: value(sack), want: want[sack] ?? [] } : null;
    },
    () => {
      const isEmptyBasketFilled = (emptyBasket: string) => includes(filled(), emptyBasket);
      const basket = find(empty ?? [], isEmptyBasketFilled);
      return basket ? { kind: "filled", basket } : null;
    },
    () => {
      const unused = full ? difference(buildRound.baskets, filled()) : [];
      return unused.length ? { kind: "unused", baskets: unused } : null;
    },
  ];
  return reduce(checks, keepFirstVerdict, null) ?? { kind: "ok", filled: filled() };
}
