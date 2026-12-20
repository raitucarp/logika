import { constant, countBy, difference, filter, indexOf, some, take, values, without } from "lodash-es";
import { match } from "ts-pattern";
import { apply, preimage } from "./rulebook";
import type { FleetSpecification, Isle, PlanStep, Side, Specification } from "./types";

/**
 * Pure rules of the strait. A plan of one side maps boats to berths of the
 * other island; it is one-to-one (injective) when no berth holds two boats,
 * and empty berths are allowed. A finite plan exists exactly when the boats
 * can be matched to fitting berths, which a small search decides. The bonus
 * follows chains: from a Ternate berth back to the Tidore boat moored there,
 * from that boat's own berth back to the Ternate boat moored there, until a
 * berth is empty: the island where the chain starts decides the partner.
 */

export const sourceIsle = (side: Side): Isle => (side === "ab" ? "first" : "second");
export const berthIsle = (side: Side): Isle => (side === "ab" ? "second" : "first");
export const fleetOf = ({ first, second }: Specification, isle: Isle): FleetSpecification =>
  isle === "first" ? first : second;
export const sideFrom = (isle: Isle): Side => (isle === "first" ? "ab" : "ba");

/** A boat's length (1–3) and a berth's length (1–3). */
export const sizeOf = ({ size, items }: FleetSpecification, id: string) => size?.[indexOf(items, id)] ?? 1;
export const lengthOf = ({ berth, items }: FleetSpecification, id: string) => berth?.[indexOf(items, id)] ?? 3;

/** Does the boat (of the side's fleet) fit the berth (of the other island)? */
export const fits = (specification: Specification, side: Side, boat: string, berth: string) =>
  sizeOf(fleetOf(specification, sourceIsle(side)), boat) <= lengthOf(fleetOf(specification, berthIsle(side)), berth);

type OkFunction = (boat: string, berth: string) => boolean;

/** Can every boat get its own fitting berth? (A depth-first search; fleets here are small.) */
export function canPlace(boats: string[], berths: string[], ok: OkFunction): boolean {
  if (boats.length === 0) return true;
  const [boat, ...rest] = boats;
  const canBerthBoat = (berth: string) => ok(boat, berth) && canPlace(rest, without(berths, berth), ok);
  return some(berths, canBerthBoat);
}

/** Is there a one-to-one plan for the whole drawn fleet of a side? */
export const planPossible = (specification: Specification, side: Side) => {
  const fitsBerth = (x: string, y: string) => fits(specification, side, x, y);
  return canPlace(
    fleetOf(specification, sourceIsle(side)).items,
    fleetOf(specification, berthIsle(side)).items,
    fitsBerth
  );
};

/** The boats a plan step must moor (an endless fleet's hand step: only the first `count`). */
export const needed = (specification: Specification, step: PlanStep) => {
  const { count } = step;
  const all = fleetOf(specification, sourceIsle(step.side)).items;
  return count === undefined ? all : take(all, count);
};

/** Berths that hold two or more boats. */
export const crowded = (moor: Record<string, string>) => {
  const counts = countBy(values(moor));
  const isBerthCrowded = (key: string) => counts[key] > 1;
  return filter(Object.keys(counts), isBerthCrowded);
};

/** Every needed boat is moored and no berth holds two boats. */
export const planDone = (moor: Record<string, string>, boats: string[]) => {
  const isBoatMoored = (boat: string) => moor[boat] !== undefined;
  return boats.every(isBoatMoored) && crowded(moor).length === 0;
};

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
export function back(specification: Specification, at: Link): Link | null {
  const { isle, id } = at;
  const side: Side = isle === "first" ? "ba" : "ab";
  const rule = specification.fixed?.[side];
  const kind = fleetOf(specification, sourceIsle(side)).kind;
  const previous = rule ? preimage(rule, id, kind) : null;
  return previous === null ? null : { isle: sourceIsle(side), id: previous };
}

/** The whole chain behind a Ternate boat (itself first), and where it starts ("loop" if it closes). */
export function chainOf(
  specification: Specification,
  boatId: string,
  limit = 40
): { links: Link[]; start: Isle | "loop" } {
  const walk = (links: Link[]): { links: Link[]; start: Isle | "loop" } => {
    const last = links[links.length - 1];
    const previous = back(specification, last);
    if (previous === null) return { links, start: last.isle };
    const isPreviousBoat = ({ isle, id }: Link) => isle === previous.isle && id === previous.id;
    if (some(links, isPreviousBoat) || links.length >= limit) return { links, start: "loop" };
    return walk([...links, previous]);
  };
  return walk([{ isle: "first", id: boatId }]);
}

type PartnerUse = "f" | "g";

/** The partner the construction gives a Ternate boat: f(a) if its chain starts at Ternate, g⁻¹(a) if at Tidore. */
export function partner(specification: Specification, boatId: string, use: PartnerUse) {
  const { fixed } = specification;
  if (use === "f") return fixed?.ab ? apply(fixed.ab, boatId) : null;
  return back(specification, { isle: "first", id: boatId })?.id ?? null;
}

/** Is a choice right for a chain start? (A closed loop accepts both.) */
export const rightUse = (start: Isle | "loop", use: PartnerUse) =>
  start === "loop" || (start === "first") === (use === "f");

interface BlemishOfInput {
  readonly mistakes: number;
  readonly wasted: number;
}

/** Blemishes: a mistake counts twice, a wasted move once. */
export const blemishOf = ({ mistakes, wasted }: BlemishOfInput) => 2 * mistakes + wasted;

export const starsFor = (blemish: number): 1 | 2 | 3 =>
  match(blemish)
    .returnType<1 | 2 | 3>()
    .when(constant(blemish === 0), constant(3))
    .when(constant(blemish <= 3), constant(2))
    .otherwise(constant(1));
