import { find, indexOf, map, reject, sortBy, uniqWith } from "lodash-es";
import { match } from "ts-pattern";
import type { OrderClassId, OrdersArrow, OrdersPropertyCopy } from "@/data/schema/orders-lab";
import type { PropertiesArrow, RelationPropertyId } from "@/data/schema/properties-lab";
import { findWitness, type Witness } from "./prop-relation-math";
import { fillSlots, witnessSlots } from "./prop-witness";

interface HasWitnessInput {
  witness: Witness | null;
}

/** The five kinds of order, loosest first: the three non-strict ones, then the two strict ones. */
export const CLASS_ORDER: OrderClassId[] = ["preorder", "partial", "linear", "strict", "strictLinear"];

const whenPreorder = (): RelationPropertyId[] => ["reflexive", "transitive"];
const whenPartial = (): RelationPropertyId[] => ["reflexive", "transitive", "antisymmetric"];
const whenLinear = (): RelationPropertyId[] => ["reflexive", "transitive", "antisymmetric", "connected"];
const whenStrict = (): RelationPropertyId[] => ["irreflexive", "asymmetric", "transitive"];
const whenStrictLinear = (): RelationPropertyId[] => ["irreflexive", "asymmetric", "transitive", "connected"];

/** The properties each kind of order demands, in the order the definitions add them. */
export const classNeeds = (id: OrderClassId): RelationPropertyId[] =>
  match(id)
    .with("preorder", whenPreorder)
    .with("partial", whenPartial)
    .with("linear", whenLinear)
    .with("strict", whenStrict)
    .with("strictLinear", whenStrictLinear)
    .exhaustive();

export interface ClassVerdict {
  readonly id: OrderClassId;
  /** The first demanded property the relation lacks, or `null` when it is this kind of order. */
  readonly failed: RelationPropertyId | null;
  readonly witness: Witness | null;
}

/** Checks the demands in order and stops at the first one that breaks. */
export function classVerdict(id: OrderClassId, domain: string[], relation: PropertiesArrow[]): ClassVerdict {
  const checkDemand = (id: RelationPropertyId) => ({ id, witness: findWitness(id, domain, relation) });
  const checks = map(classNeeds(id), checkDemand);
  const hasWitness = ({ witness }: HasWitnessInput) => witness !== null;
  const broken = find(checks, hasWitness);
  return broken ? { id, failed: broken.id, witness: broken.witness } : { id, failed: null, witness: null };
}

export const classReport = (domain: string[], relation: PropertiesArrow[]): ClassVerdict[] => {
  const reportClass = (id: OrderClassId) => classVerdict(id, domain, relation);
  return map(CLASS_ORDER, reportClass);
};

/** Sentence explaining why a property breaks, filled with the stones of the counter-example. */
export const failureNote = (copy: OrdersPropertyCopy | undefined, witness: Witness | null): string =>
  copy === undefined || witness === null
    ? ""
    : fillSlots(
        witness.kind === "loop" && copy.loopBreakNote ? copy.loopBreakNote : copy.breakNote,
        witnessSlots(witness)
      );

export const toTuples = (arrows: OrdersArrow[]): PropertiesArrow[] => {
  const createToTuple = ({ from, to }: OrdersArrow): PropertiesArrow => [from, to];
  return map(arrows, createToTuple);
};

const inDomainOrder = (domain: string[], relation: PropertiesArrow[]) => {
  const measureArrowOrder = ([first, second]: PropertiesArrow) =>
    indexOf(domain, first) * domain.length + indexOf(domain, second);
  return sortBy(relation, measureArrowOrder);
};

const sameArrow = (firstArrow: PropertiesArrow, secondArrow: PropertiesArrow) =>
  firstArrow[0] === secondArrow[0] && firstArrow[1] === secondArrow[1];

const createLoop = (x: string): PropertiesArrow => [x, x];

/** Reflexive closure R ∪ Id_A: every loop ⟨x, x⟩ added. */
export const withDiagonal = (domain: string[], relation: PropertiesArrow[]): PropertiesArrow[] =>
  inDomainOrder(domain, uniqWith([...relation, ...map(domain, createLoop)], sameArrow));

/** R \ Id_A: every loop removed. */
export const withoutDiagonal = (relation: PropertiesArrow[]): PropertiesArrow[] => {
  const isFirstOfSecond = ([first, second]: PropertiesArrow) => first === second;
  return reject(relation, isFirstOfSecond);
};
