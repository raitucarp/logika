import {
  constant,
  every,
  filter,
  flatMap,
  groupBy,
  includes,
  isEqual,
  map,
  max,
  min,
  range,
  reduce,
  some,
  toPairs,
  uniq,
  uniqWith,
  values,
  without,
  xorWith,
} from "lodash-es";
import { match } from "ts-pattern";
import type { BuildRound, CompareRound, ProbeRound } from "./types";
import { allowed, Chute, sameChute } from "./chute-rules";

interface Entry {
  [x: string]: string;
}
export type Mapping = Record<string, string>;

/** The basket rules of a card on the baskets that got rice. */
const basketsOk = (buildRound: BuildRound, filled: string[]) => {
  const isForbiddenBasketFilled = (basket: string) => includes(filled, basket);
  return (
    !some(buildRound.empty ?? [], isForbiddenBasketFilled) &&
    (!buildRound.full || every(buildRound.baskets, isForbiddenBasketFilled))
  );
};

/** Every function the card accepts. */
export function accepted(buildRound: BuildRound): Mapping[] {
  const extendMappingsBySack = (sack: Mapping[], sackName: string) => {
    const extendMappingByBaskets = (entry: Mapping) => {
      const assignSackToBasket = (basket: string) => ({ ...entry, [sackName]: basket });
      return map(allowed(buildRound, sackName), assignSackToBasket);
    };
    return flatMap(sack, extendMappingByBaskets);
  };
  const all = reduce(buildRound.sacks, extendMappingsBySack, [{}]);
  const meetsBasketRules = (entry: Entry) => basketsOk(buildRound, uniq(values(entry)));
  return filter(all, meetsBasketRules);
}

/** Can any chute layout fulfil the card? If not, the right move is to refuse it. */
export const feasible = (buildRound: BuildRound) => accepted(buildRound).length > 0;

const createChute = ([sack, basket]: [string, string]): Chute => [sack, basket];

const chutesOf = (mapping: Mapping): Chute[] => map(toPairs(mapping), createChute);

/** Chutes to lay or lift to turn `layout` into the mapping `f`. */
export const editsTo = (layout: Chute[], mapping: Mapping) => xorWith(layout, chutesOf(mapping), sameChute).length;

/** The fewest chute changes that fulfil the card (refusing costs none). */
export const buildParent = (buildRound: BuildRound) => {
  const countEditsFromStart = (entry: Mapping) => editsTo(buildRound.start ?? [], entry);
  return min(map(accepted(buildRound), countEditsFromStart)) ?? 0;
};

/** An option's values on the test sacks. */
const tableOf = ({ sacks, options }: ProbeRound, index: number) => {
  const readOptionValue = (sack: string) => options[index]?.values[sack] ?? "";
  return map(sacks, readOptionValue);
};

/** Is option i right: the same value as the true rule for every sack (extensionality)? */
export const optionRight = (probeRound: ProbeRound, index: number) =>
  isEqual(tableOf(probeRound, index), tableOf(probeRound, probeRound.truth));

/**
 * The fewest tests that always tell the right option apart, whatever the
 * outcomes: options with equal values count as one rule.
 */
export function probeParent(probeRound: ProbeRound): number {
  const { options, sacks } = probeRound;
  const depth = (cands: number[], left: string[]): number => {
    const readTable = (candidate: number) => tableOf(probeRound, candidate);
    if (uniqWith(map(cands, readTable), isEqual).length <= 1) return 0;
    const createCost = (sack: string) => {
      const readCandidateOutcome = (candidate: number) => options[candidate]?.values[sack];
      const measureRemainingDepth = (candidateGroup: number[]) => depth(candidateGroup, without(left, sack));
      return 1 + (max(map(values(groupBy(cands, readCandidateOutcome)), measureRemainingDepth)) ?? 0);
    };
    const costs = map(left, createCost);
    return min(costs) ?? 0;
  };
  return depth(range(options.length), sacks);
}

/** Two mills are one function when they agree on every sack. */
export const sameMills = ({ sacks, firstMill, secondMill }: CompareRound) => {
  const millsAgreeOnSack = (sack: string) => firstMill[sack] === secondMill[sack];
  return every(sacks, millsAgreeOnSack);
};

/** Saying "the same" needs no test when the gears show it; "different" needs one telling sack. */
export const compareParent = (compareRound: CompareRound) => (sameMills(compareRound) ? 0 : 1);

export const starsFor = (
  mistakes: number,
  over: number,
  [threeStarLimit, twoStarLimit]: [number, number] = [2, 4]
): 1 | 2 | 3 =>
  match(mistakes)
    .returnType<1 | 2 | 3>()
    .when(constant(mistakes === 0 && over <= threeStarLimit), constant(3))
    .when(constant(mistakes <= 1 && over <= twoStarLimit), constant(2))
    .otherwise(constant(1));
