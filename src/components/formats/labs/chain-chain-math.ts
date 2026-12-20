import { difference, every, filter, find, flatMap, includes, isEmpty, map, sortBy, uniqBy } from "lodash-es";
import type { ChainAffine } from "@/data/schema/chains-lab";
import type { Dot } from "./function-graph-dots";
import type { Assignment } from "./function-kind-kind-math";

interface WriteDotKeyInput {
  x: string;
  y: string;
}

/** The three sets of a chain f: A → B, g: B → C, as member ids. */
export interface ChainSets {
  readonly firstSet: string[];
  readonly secondSet: string[];
  readonly thirdSet: string[];
}

/** One walk x → f(x) → g(f(x)). */
export interface Leg {
  readonly x: string;
  readonly y: string;
  readonly z: string;
}

/** (g ∘ f)(x) = g(f(x)) for every x of A. */
export const compose = (domain: string[], firstAssignment: Assignment, secondAssignment: Assignment): Assignment => {
  const pairWithComposite = (x: string): [string, string] => [x, secondAssignment[firstAssignment[x]]];
  return Object.fromEntries(map(domain, pairWithComposite));
};

/** Every member of A walked through f and then g, in the order of A. */
export const traceAll = (domain: string[], firstAssignment: Assignment, secondAssignment: Assignment): Leg[] => {
  const traceMember = (x: string) => ({ x, y: firstAssignment[x], z: secondAssignment[firstAssignment[x]] });
  return map(domain, traceMember);
};

/** The arrows of a function as dots ⟨x, f(x)⟩ for the two-oval diagram. */
export const dotsOf = (domain: string[], assignment: Assignment): Dot[] => {
  const isAssigned = (x: string) => assignment[x] !== undefined;
  const createDot = (x: string) => ({ x, y: assignment[x] });
  return map(filter(domain, isAssigned), createDot);
};

/** Every route ⟨x, y⟩ ∈ R_f, ⟨y, z⟩ ∈ R_g: the witnesses of the relative product R_f | R_g. */
export const routes = (firstDots: Dot[], secondDots: Dot[]): Leg[] => {
  const createRoute = ({ y, x }: Dot) => {
    const startsAtMiddle = ({ x }: Dot) => x === y;
    const createRouteThrough = (dot: Dot) => ({ x, y, z: dot.y });
    return map(filter(secondDots, startsAtMiddle), createRouteThrough);
  };
  return flatMap(firstDots, createRoute);
};

const createCompositeDot = ({ x, z }: Leg) => ({ x, y: z });
const writeDotKey = ({ x, y }: WriteDotKeyInput) => `${x}>${y}`;

/** R_f | R_g = {⟨x, z⟩ : ∃y (R_f xy ∧ R_g yz)}, in the order of A then C. */
export const relativeProduct = ({ firstSet, thirdSet }: ChainSets, firstDots: Dot[], secondDots: Dot[]): Dot[] => {
  const rankDot = ({ x, y }: WriteDotKeyInput) => firstSet.indexOf(x) * (thirdSet.length + 1) + thirdSet.indexOf(y);
  return sortBy(uniqBy(map(routes(firstDots, secondDots), createCompositeDot), writeDotKey), rankDot);
};

/** Two sets of dots hold exactly the same pairs. */
export const sameDots = (firstDots: Dot[], secondDots: Dot[]) => {
  const hasFind = ({ x, y }: Dot) => !!find(secondDots, { x, y });
  return firstDots.length === secondDots.length && every(firstDots, hasFind);
};

/** What happens when the order is swapped: f ∘ g means g first, then f. */
export type SwapOutcome =
  | { kind: "undefined"; y: string; z: string }
  | { kind: "other-domain"; dots: Dot[] }
  | { kind: "differs"; dots: Dot[]; x: string; compositeValue: string; swappedValue: string }
  | { kind: "same"; dots: Dot[] };

const sameSet = (firstSet: string[], secondSet: string[]) =>
  isEmpty(difference(firstSet, secondSet)) && isEmpty(difference(secondSet, firstSet));

/**
 * f ∘ g needs every value g(y) to lie in A, the daerah asal of f. If one does not, f has nothing to say
 * about it and f ∘ g is not defined. If it is defined, it runs on B; it can only equal g ∘ f when A = B = C
 * and both orders agree on every member.
 */
export function swapOutcome(sets: ChainSets, firstAssignment: Assignment, secondAssignment: Assignment): SwapOutcome {
  const isOutsideDomain = (y: string) => !includes(sets.firstSet, secondAssignment[y]);
  const stray = find(sets.secondSet, isOutsideDomain);
  if (stray !== undefined) return { kind: "undefined", y: stray, z: secondAssignment[stray] };
  const firstAfterSecond = compose(sets.secondSet, secondAssignment, firstAssignment);
  const dots = dotsOf(sets.secondSet, firstAfterSecond);
  if (!sameSet(sets.firstSet, sets.secondSet) || !sameSet(sets.secondSet, sets.thirdSet))
    return { kind: "other-domain", dots };
  const secondAfterFirst = compose(sets.firstSet, firstAssignment, secondAssignment);
  const isChangedBySwap = (member: string) => secondAfterFirst[member] !== firstAfterSecond[member];
  const x = find(sets.firstSet, isChangedBySwap);
  return x === undefined
    ? { kind: "same", dots }
    : { kind: "differs", dots, x, compositeValue: secondAfterFirst[x], swappedValue: firstAfterSecond[x] };
}

/** x ↦ mul · x + add, the shape of the source's f(x) = x + 1 and g(x) = 2x. */
export const affine = ({ multiplier, add }: ChainAffine, x: number) => multiplier * x + add;

interface Pool {
  id: string;
  name: string;
}

/** The members with the given ids, in the order of the ids (unknown ids keep their symbol as name). */
export const pickMembers = (pool: Pool[], ids: string[]) => {
  const createPickMember = (id: string) => find(pool, { id }) ?? { id, name: id };
  return map(ids, createPickMember);
};
