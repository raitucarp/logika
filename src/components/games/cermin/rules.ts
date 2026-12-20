import { constant, difference, every, filter, includes, map, some, without } from "lodash-es";
import { P, match } from "ts-pattern";
import type { CabinetSpecification, Predicate, Specification } from "./types";
import {
  cabinetById,
  exists,
  has,
  inHall,
  isCabinet,
  isRuled,
  liveContents,
  positionOf,
  tagsOf,
  World,
} from "./hall-world";
import type {
  CabinetResult,
  WhenConjunctionInput,
  WhenListedInput,
  WhenNegatedInput,
  WhenWithHeldByInput,
  WhenWithHoldsInput,
  WhenWithOrInput,
  WhenWithTagInput,
} from "./rules-types";

/** φ(x) in the current state of the hall. */
export const satisfies = (specification: Specification, world: World, x: string, predicate: Predicate): boolean => {
  const whenWithTag = ({ tag }: WhenWithTagInput) => includes(tagsOf(specification, x), tag);
  const whenSelf = () => isCabinet(specification, x) && has(world, x, x);
  const whenWithHolds = ({ holds }: WhenWithHoldsInput) => isCabinet(specification, x) && has(world, x, holds);
  const whenWithHeldBy = ({ heldBy }: WhenWithHeldByInput) => has(world, heldBy, x);
  const whenEmpty = () => isCabinet(specification, x) && liveContents(world, x).length === 0;
  const whenListed = ({ is }: WhenListedInput) => includes(is, x);
  const whenNegated = ({ not }: WhenNegatedInput) => !satisfies(specification, world, x, not);
  const whenConjunction = ({ and }: WhenConjunctionInput) => {
    const satisfiesPredicate = (predicate: Predicate) => satisfies(specification, world, x, predicate);
    return every(and, satisfiesPredicate);
  };
  const whenWithOr = ({ or }: WhenWithOrInput) => {
    const satisfiesPredicate = (predicate: Predicate) => satisfies(specification, world, x, predicate);
    return some(or, satisfiesPredicate);
  };
  return match(predicate)
    .with({ tag: P.string }, whenWithTag)
    .with({ self: true }, whenSelf)
    .with({ holds: P.string }, whenWithHolds)
    .with({ heldBy: P.string }, whenWithHeldBy)
    .with({ empty: true }, whenEmpty)
    .with({ is: P.array() }, whenListed)
    .with({ not: P.nonNullable }, whenNegated)
    .with({ and: P.array() }, whenConjunction)
    .with({ or: P.array() }, whenWithOr)
    .otherwise(constant(false));
};

/** Every thing that exists in the hall right now. */
export const everything = ({ cabinets, items }: Specification, world: World) => {
  const isExistingThing = (id: string) => exists(world, id);
  return filter([...map(cabinets, "id"), ...map(items, "id")], isExistingThing);
};

/** Is x among the things the cabinet's rule looks at? */
export const inDomain = (specification: Specification, world: World, cab: string, x: string) => {
  const rule = cabinetById(specification, cab)?.rule;
  const at = positionOf(specification, world, x);
  return !!rule && exists(world, x) && (!rule.inHall || (!!at && inHall(specification, at)));
};

/** The members the rule demands: {x | φ(x)} (restricted to the hall when asked). */
export const required = (specification: Specification, world: World, cab: string) => {
  const rule = cabinetById(specification, cab)?.rule;
  if (!rule) return [];
  const isDemandedMember = (x: string) =>
    inDomain(specification, world, cab, x) && satisfies(specification, world, x, rule.predicate);
  return filter(everything(specification, world), isDemandedMember);
};

/** Does the cabinet hold x exactly when its rule says so? */
export const agreesAt = (specification: Specification, world: World, cab: string, x: string) => {
  const rule = cabinetById(specification, cab)?.rule;
  return (
    !rule ||
    has(world, cab, x) ===
      (inDomain(specification, world, cab, x) && satisfies(specification, world, x, rule.predicate))
  );
};

export const withCord = (world: World, cab: string, x: string, isOn: boolean): World => ({
  ...world,
  contents: {
    ...world.contents,
    [cab]: isOn ? [...without(world.contents[cab] ?? [], x), x] : without(world.contents[cab] ?? [], x),
  },
});

/** The cabinet holds exactly what its rule demands among the others, and `C ∈ C` is set to `self`. */
const settled = (specification: Specification, world: World, cab: string, isSelfListed: boolean): World => {
  const currentWorld = withCord(world, cab, cab, isSelfListed);
  const others = without(required(specification, currentWorld, cab), cab);
  return { ...currentWorld, contents: { ...currentWorld.contents, [cab]: isSelfListed ? [...others, cab] : others } };
};

/** Answers to "C ∈ C?" (true/false) under which a well-filled C agrees with its rule about itself. */
export const consistentSelf = (specification: Specification, world: World, cab: string) => {
  const isConsistentAnswer = (isOtherTrue: boolean) =>
    agreesAt(specification, settled(specification, world, cab, isOtherTrue), cab, cab);
  return filter([false, true], isConsistentAnswer);
};

/** Russell's trap: both answers to "C ∈ C?" break C's own rule. */
export const paradoxical = (specification: Specification, world: World, cab: string) =>
  isRuled(cabinetById(specification, cab)) &&
  exists(world, cab) &&
  consistentSelf(specification, world, cab).length === 0;

export const evaluateCabinet = (specification: Specification, world: World, cab: string): CabinetResult => {
  const need = required(specification, world, cab);
  const held = liveContents(world, cab);
  const missing = difference(need, held);
  const extra = difference(held, need);
  return {
    id: cab,
    isOk: missing.length + extra.length === 0,
    missing,
    extra,
    isParadox: paradoxical(specification, world, cab),
  };
};

export function evaluate(specification: Specification, world: World) {
  const isRuledCabinet = (cabinet: CabinetSpecification) => isRuled(cabinet) && exists(world, cabinet.id);
  const ruled = filter(specification.cabinets, isRuledCabinet);
  const createResult = ({ id }: CabinetSpecification) => evaluateCabinet(specification, world, id);
  const results = map(ruled, createResult);
  return { results, fixed: filter(results, "isOk").length, total: results.length, isWin: every(results, "isOk") };
}

export type Evaluation = ReturnType<typeof evaluate>;
