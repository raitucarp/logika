import { filter, find, flatMap, indexOf, map, reject, some, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import type { PropertiesArrow, RelationPropertyId } from "@/data/schema/properties-lab";

/** Badge order of the quest: the five of the definitions, then the two "negative" ones. */
export const PROPERTY_ORDER: RelationPropertyId[] = [
  "reflexive", "symmetric", "transitive", "antisymmetric", "connected", "irreflexive", "asymmetric",
];

/** Why a badge fails: the smallest counter-example in the relation. */
export type Witness =
  | { kind: "missingLoop" | "loop"; x: string }
  | { kind: "oneWay" | "twoWay" | "gap"; x: string; y: string }
  | { kind: "chain"; x: string; y: string; z: string };

export interface BadgeVerdict {
  readonly id: RelationPropertyId;
  readonly witness: Witness | null;
}

export const hasArrow = (rel: PropertiesArrow[], x: string, y: string) =>
  some(rel, ([a, b]) => a === x && b === y);

/** Adds ⟨x, y⟩ if absent, removes it if present; keeps the list in stall order. */
export function toggleArrow(domain: string[], rel: PropertiesArrow[], x: string, y: string): PropertiesArrow[] {
  const next: PropertiesArrow[] = hasArrow(rel, x, y)
    ? reject(rel, ([a, b]) => a === x && b === y)
    : [...rel, [x, y]];
  return sortBy(next, ([a, b]) => indexOf(domain, a) * domain.length + indexOf(domain, b));
}

/** Every ⟨x, y⟩ with x ≠ y, each unordered pair once (x listed before y). */
export const distinctPairs = (domain: string[]): [string, string][] =>
  flatMap(domain, (x, i) => map(domain.slice(i + 1), (y): [string, string] => [x, y]));

/** All x → y → z walks along two arrows of the relation. */
const chains = (rel: PropertiesArrow[]) =>
  flatMap(rel, ([x, y]) => map(filter(rel, ([b]) => b === y), ([, z]) => ({ x, y, z })));

const loopWitness = (kind: "missingLoop" | "loop", x: string | undefined): Witness | null =>
  x === undefined ? null : { kind, x };

const pairWitness = (kind: "oneWay" | "twoWay" | "gap", pair: readonly string[] | undefined): Witness | null =>
  pair === undefined ? null : { kind, x: pair[0], y: pair[1] };

/** Returns a counter-example to the property, or `null` when the relation has it. */
export function findWitness(id: RelationPropertyId, domain: string[], rel: PropertiesArrow[]): Witness | null {
  return match(id)
    .with("reflexive", () => loopWitness("missingLoop", find(domain, (x) => !hasArrow(rel, x, x))))
    .with("irreflexive", () => loopWitness("loop", find(domain, (x) => hasArrow(rel, x, x))))
    .with("symmetric", () => pairWitness("oneWay", find(rel, ([x, y]) => !hasArrow(rel, y, x))))
    .with("asymmetric", () =>
      loopWitness("loop", find(domain, (x) => hasArrow(rel, x, x))) ??
      pairWitness("twoWay", find(rel, ([x, y]) => hasArrow(rel, y, x)))
    )
    .with("antisymmetric", () => pairWitness("twoWay", find(rel, ([x, y]) => x !== y && hasArrow(rel, y, x))))
    .with("connected", () =>
      pairWitness("gap", find(distinctPairs(domain), ([x, y]) => !hasArrow(rel, x, y) && !hasArrow(rel, y, x)))
    )
    .with("transitive", () => {
      const broken = find(chains(rel), ({ x, z }) => !hasArrow(rel, x, z));
      return broken ? { kind: "chain" as const, ...broken } : null;
    })
    .exhaustive();
}

export const holds = (id: RelationPropertyId, domain: string[], rel: PropertiesArrow[]) =>
  findWitness(id, domain, rel) === null;

/** One verdict per badge, in quest order. */
export const badgeReport = (domain: string[], rel: PropertiesArrow[]): BadgeVerdict[] =>
  map(PROPERTY_ORDER, (id) => ({ id, witness: findWitness(id, domain, rel) }));
