import { difference, every, filter, find, flatMap, includes, isEmpty, map, sortBy, uniqBy } from "lodash-es";
import type { ChnAffine } from "@/data/schema/chains-lab";
import type { Dot } from "./fng-graph-math";
import type { Assignment } from "./fnk-kind-math";

/** The three sets of a chain f: A → B, g: B → C, as member ids. */
export interface ChainSets {
  readonly a: string[];
  readonly b: string[];
  readonly c: string[];
}

/** One walk x → f(x) → g(f(x)). */
export interface Leg {
  readonly x: string;
  readonly y: string;
  readonly z: string;
}

/** (g ∘ f)(x) = g(f(x)) for every x of A. */
export const compose = (a: string[], f: Assignment, g: Assignment): Assignment =>
  Object.fromEntries(map(a, (x) => [x, g[f[x]]]));

/** Every member of A walked through f and then g, in the order of A. */
export const traceAll = (a: string[], f: Assignment, g: Assignment): Leg[] =>
  map(a, (x) => ({ x, y: f[x], z: g[f[x]] }));

/** The arrows of a function as dots ⟨x, f(x)⟩ for the two-oval diagram. */
export const dotsOf = (dom: string[], fn: Assignment): Dot[] =>
  map(filter(dom, (x) => fn[x] !== undefined), (x) => ({ x, y: fn[x] }));

/** Every route ⟨x, y⟩ ∈ R_f, ⟨y, z⟩ ∈ R_g: the witnesses of the relative product R_f | R_g. */
export const routes = (fDots: Dot[], gDots: Dot[]): Leg[] =>
  flatMap(fDots, ({ y, x }) => map(filter(gDots, ({ x }) => x === y), (q) => ({ x, y, z: q.y })));

/** R_f | R_g = {⟨x, z⟩ : ∃y (R_f xy ∧ R_g yz)}, in the order of A then C. */
export const relativeProduct = ({ a, c }: ChainSets, fDots: Dot[], gDots: Dot[]): Dot[] =>
  sortBy(
    uniqBy(map(routes(fDots, gDots), ({ x, z }) => ({ x, y: z })), ({ x, y }) => `${x}>${y}`),
    ({ x, y }) => a.indexOf(x) * (c.length + 1) + c.indexOf(y)
  );

/** Two sets of dots hold exactly the same pairs. */
export const sameDots = (p: Dot[], q: Dot[]) =>
  p.length === q.length && every(p, ({ x, y }) => !!find(q, { x, y }));

/** What happens when the order is swapped: f ∘ g means g first, then f. */
export type SwapOutcome =
  | { kind: "undefined"; y: string; z: string }
  | { kind: "other-domain"; dots: Dot[] }
  | { kind: "differs"; dots: Dot[]; x: string; gf: string; fg: string }
  | { kind: "same"; dots: Dot[] };

const sameSet = (p: string[], q: string[]) => isEmpty(difference(p, q)) && isEmpty(difference(q, p));

/**
 * f ∘ g needs every value g(y) to lie in A, the daerah asal of f. If one does not, f has nothing to say
 * about it and f ∘ g is not defined. If it is defined, it runs on B; it can only equal g ∘ f when A = B = C
 * and both orders agree on every member.
 */
export function swapOutcome(sets: ChainSets, f: Assignment, g: Assignment): SwapOutcome {
  const stray = find(sets.b, (y) => !includes(sets.a, g[y]));
  if (stray !== undefined) return { kind: "undefined", y: stray, z: g[stray] };
  const fg = compose(sets.b, g, f);
  const dots = dotsOf(sets.b, fg);
  if (!sameSet(sets.a, sets.b) || !sameSet(sets.b, sets.c)) return { kind: "other-domain", dots };
  const gf = compose(sets.a, f, g);
  const x = find(sets.a, (m) => gf[m] !== fg[m]);
  return x === undefined ? { kind: "same", dots } : { kind: "differs", dots, x, gf: gf[x], fg: fg[x] };
}

/** x ↦ mul · x + add, the shape of the source's f(x) = x + 1 and g(x) = 2x. */
export const affine = ({ mul, add }: ChnAffine, x: number) => mul * x + add;

/** The members with the given ids, in the order of the ids (unknown ids keep their symbol as name). */
export const pickMembers = (pool: { id: string; name: string }[], ids: string[]) =>
  map(ids, (id) => find(pool, { id }) ?? { id, name: id });
