import { find, indexOf, map, reject, sortBy, uniqWith } from "lodash-es";
import { match } from "ts-pattern";
import type { OrderClassId, OrdersArrow, OrdersPropertyCopy } from "@/data/schema/orders-lab";
import type { PropertiesArrow, RelationPropertyId } from "@/data/schema/properties-lab";
import { findWitness, type Witness } from "./prop-relation-math";
import { fillSlots, witnessSlots } from "./prop-witness";

/** The five kinds of order, loosest first: the three non-strict ones, then the two strict ones. */
export const CLASS_ORDER: OrderClassId[] = ["preorder", "partial", "linear", "strict", "strictLinear"];

/** The properties each kind of order demands, in the order the definitions add them. */
export const classNeeds = (id: OrderClassId): RelationPropertyId[] =>
  match(id)
    .with("preorder", (): RelationPropertyId[] => ["reflexive", "transitive"])
    .with("partial", (): RelationPropertyId[] => ["reflexive", "transitive", "antisymmetric"])
    .with("linear", (): RelationPropertyId[] => ["reflexive", "transitive", "antisymmetric", "connected"])
    .with("strict", (): RelationPropertyId[] => ["irreflexive", "asymmetric", "transitive"])
    .with("strictLinear", (): RelationPropertyId[] => ["irreflexive", "asymmetric", "transitive", "connected"])
    .exhaustive();

export interface ClassVerdict {
  readonly id: OrderClassId;
  /** The first demanded property the relation lacks, or `null` when it is this kind of order. */
  readonly failed: RelationPropertyId | null;
  readonly witness: Witness | null;
}

/** Checks the demands in order and stops at the first one that breaks. */
export function classVerdict(id: OrderClassId, domain: string[], rel: PropertiesArrow[]): ClassVerdict {
  const checks = map(classNeeds(id), (p) => ({ p, w: findWitness(p, domain, rel) }));
  const broken = find(checks, ({ w }) => w !== null);
  return broken ? { id, failed: broken.p, witness: broken.w } : { id, failed: null, witness: null };
}

export const classReport = (domain: string[], rel: PropertiesArrow[]): ClassVerdict[] =>
  map(CLASS_ORDER, (id) => classVerdict(id, domain, rel));

/** Sentence explaining why a property breaks, filled with the stones of the counter-example. */
export const failureNote = (copy: OrdersPropertyCopy | undefined, w: Witness | null): string =>
  copy === undefined || w === null
    ? ""
    : fillSlots(w.kind === "loop" && copy.loopBreakNote ? copy.loopBreakNote : copy.breakNote, witnessSlots(w));

export const toTuples = (arrows: OrdersArrow[]): PropertiesArrow[] => map(arrows, ({ from, to }): PropertiesArrow => [from, to]);

const inDomainOrder = (domain: string[], rel: PropertiesArrow[]) =>
  sortBy(rel, ([a, b]) => indexOf(domain, a) * domain.length + indexOf(domain, b));

const sameArrow = (p: PropertiesArrow, q: PropertiesArrow) => p[0] === q[0] && p[1] === q[1];

/** Reflexive closure R ∪ Id_A: every loop ⟨x, x⟩ added. */
export const withDiagonal = (domain: string[], rel: PropertiesArrow[]): PropertiesArrow[] =>
  inDomainOrder(domain, uniqWith([...rel, ...map(domain, (x): PropertiesArrow => [x, x])], sameArrow));

/** R \ Id_A: every loop removed. */
export const withoutDiagonal = (rel: PropertiesArrow[]): PropertiesArrow[] => reject(rel, ([a, b]) => a === b);

