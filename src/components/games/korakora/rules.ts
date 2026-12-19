import { countBy, difference, filter, indexOf, some, take, values, without } from "lodash-es";
import { match } from "ts-pattern";
import { apply, preimage } from "./rulebook";
import type { FleetSpec, Isle, PlanStep, Side, Spec } from "./types";

/**
 * Pure rules of the strait. A plan of one side maps boats to berths of the
 * other island; it is one-to-one (injective) when no berth holds two boats,
 * and empty berths are allowed. A finite plan exists exactly when the boats
 * can be matched to fitting berths, which a small search decides. The bonus
 * follows chains: from a Ternate berth back to the Tidore boat moored there,
 * from that boat's own berth back to the Ternate boat moored there, until a
 * berth is empty: the island where the chain starts decides the partner.
 */

export const sourceIsle = (side: Side): Isle => (side === "ab" ? "a" : "b");
export const berthIsle = (side: Side): Isle => (side === "ab" ? "b" : "a");
export const fleetOf = ({ a, b }: Spec, isle: Isle): FleetSpec => (isle === "a" ? a : b);
export const sideFrom = (isle: Isle): Side => (isle === "a" ? "ab" : "ba");

/** A boat's length (1–3) and a berth's length (1–3). */
export const sizeOf = ({ size, items }: FleetSpec, id: string) => size?.[indexOf(items, id)] ?? 1;
export const lengthOf = ({ berth, items }: FleetSpec, id: string) => berth?.[indexOf(items, id)] ?? 3;

/** Does the boat (of the side's fleet) fit the berth (of the other island)? */
export const fits = (spec: Spec, side: Side, boat: string, berth: string) =>
  sizeOf(fleetOf(spec, sourceIsle(side)), boat) <= lengthOf(fleetOf(spec, berthIsle(side)), berth);

/** Can every boat get its own fitting berth? (A depth-first search; fleets here are small.) */
export function canPlace(boats: string[], berths: string[], ok: (boat: string, berth: string) => boolean): boolean {
  if (boats.length === 0) return true;
  const [boat, ...rest] = boats;
  return some(berths, (berth) => ok(boat, berth) && canPlace(rest, without(berths, berth), ok));
}

/** Is there a one-to-one plan for the whole drawn fleet of a side? */
export const planPossible = (spec: Spec, side: Side) =>
  canPlace(fleetOf(spec, sourceIsle(side)).items, fleetOf(spec, berthIsle(side)).items, (x, y) => fits(spec, side, x, y));

/** The boats a plan step must moor (an endless fleet's hand step: only the first `count`). */
export const needed = (spec: Spec, step: PlanStep) => {
  const { count } = step;
  const all = fleetOf(spec, sourceIsle(step.side)).items;
  return count === undefined ? all : take(all, count);
};

/** Berths that hold two or more boats. */
export const crowded = (moor: Record<string, string>) => {
  const counts = countBy(values(moor));
  return filter(Object.keys(counts), (key) => counts[key] > 1);
};

/** Every needed boat is moored and no berth holds two boats. */
export const planDone = (moor: Record<string, string>, boats: string[]) =>
  boats.every((boat) => moor[boat] !== undefined) && crowded(moor).length === 0;

/** Drawn berths of the other island that stay empty. */
export const emptyBerths = (moor: Record<string, string>, berths: string[]) => difference(berths, values(moor));

/** One step of a chain, backwards across the strait. */
export interface Link {
  readonly isle: Isle;
  readonly id: string;
}

/**
 * The boat moored at a berth by the fixed plans: at Ternate's berth a lies
 * Tidore's boat g⁻¹(a); at Tidore's berth b lies Ternate's boat f⁻¹(b).
 */
export function back(spec: Spec, at: Link): Link | null {
  const { isle, id } = at;
  const side: Side = isle === "a" ? "ba" : "ab";
  const rule = spec.fixed?.[side];
  const kind = fleetOf(spec, sourceIsle(side)).kind;
  const previous = rule ? preimage(rule, id, kind) : null;
  return previous === null ? null : { isle: sourceIsle(side), id: previous };
}

/** The whole chain behind a Ternate boat (itself first), and where it starts ("loop" if it closes). */
export function chainOf(spec: Spec, a: string, limit = 40): { links: Link[]; start: Isle | "loop" } {
  const walk = (links: Link[]): { links: Link[]; start: Isle | "loop" } => {
    const last = links[links.length - 1];
    const previous = back(spec, last);
    if (previous === null) return { links, start: last.isle };
    if (some(links, ({ isle, id }) => isle === previous.isle && id === previous.id) || links.length >= limit) return { links, start: "loop" };
    return walk([...links, previous]);
  };
  return walk([{ isle: "a", id: a }]);
}

/** The partner the construction gives a Ternate boat: f(a) if its chain starts at Ternate, g⁻¹(a) if at Tidore. */
export function partner(spec: Spec, a: string, use: "f" | "g") {
  const { fixed } = spec;
  if (use === "f") return fixed?.ab ? apply(fixed.ab, a) : null;
  return back(spec, { isle: "a", id: a })?.id ?? null;
}

/** Is a choice right for a chain start? (A closed loop accepts both.) */
export const rightUse = (start: Isle | "loop", use: "f" | "g") => start === "loop" || (start === "a") === (use === "f");

/** Blemishes: a mistake counts twice, a wasted move once. */
export const blemishOf = ({ mistakes, wasted }: { readonly mistakes: number; readonly wasted: number }) => 2 * mistakes + wasted;

export const starsFor = (blemish: number): 1 | 2 | 3 => match(blemish)
  .returnType<1 | 2 | 3>()
  .when(() => blemish === 0, () => 3)
  .when(() => blemish <= 3, () => 2)
  .otherwise(() => 1);
