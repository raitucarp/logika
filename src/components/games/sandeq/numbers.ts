import { constant, find, map, range, sortBy, uniqBy } from "lodash-es";
import { match } from "ts-pattern";
import { SystemElement, isPair, parseElement, showElement, System, SystemKind, tidy, wrap } from "./number-system";

export const add = (system: System, element: SystemElement, otherElement: SystemElement): SystemElement => {
  const whenSlipOrMediant = (): SystemElement => [element[0] + otherElement[0], element[1] + otherElement[1]];
  const whenRationalSum = (): SystemElement => [
    element[0] * otherElement[1] + otherElement[0] * element[1],
    element[1] * otherElement[1],
  ];
  const otherwiseWrappedSum = (): SystemElement => [wrap(system, element[0] + otherElement[0]), 1];
  return match(system.kind)
    .with("slip", "mediant", whenSlipOrMediant)
    .with("rat", whenRationalSum)
    .otherwise(otherwiseWrappedSum);
};

export const multiply = (system: System, element: SystemElement, otherElement: SystemElement): SystemElement => {
  const whenSlipProduct = (): SystemElement => [
    element[0] * otherElement[0] + element[1] * otherElement[1],
    element[0] * otherElement[1] + otherElement[0] * element[1],
  ];
  const whenFractionProduct = (): SystemElement => [element[0] * otherElement[0], element[1] * otherElement[1]];
  const otherwiseWrappedProduct = (): SystemElement => [wrap(system, element[0] * otherElement[0]), 1];
  return match(system.kind)
    .with("slip", whenSlipProduct)
    .with("rat", "mediant", whenFractionProduct)
    .otherwise(otherwiseWrappedProduct);
};

/** The same number (the same class for slips and fractions). */
export const same = ({ kind }: System, element: SystemElement, otherElement: SystemElement) => {
  const whenSlipSame = () => element[0] + otherElement[1] === otherElement[0] + element[1];
  const whenFractionSame = () => element[0] * otherElement[1] === otherElement[0] * element[1];
  const otherwiseSameNumber = () => element[0] === otherElement[0];
  return match(kind).with("slip", whenSlipSame).with("rat", "mediant", whenFractionSame).otherwise(otherwiseSameNumber);
};

/** The boat's order: the usual one, slips by a + d ≤ b + c, the zig-zag queue by size first. */
export const lessOrEqual = ({ kind }: System, element: SystemElement, otherElement: SystemElement) => {
  const whenSlipOrder = () => element[0] + otherElement[1] <= element[1] + otherElement[0];
  const whenFractionOrder = () => element[0] * otherElement[1] <= otherElement[0] * element[1];
  const whenZig = () =>
    Math.abs(element[0]) < Math.abs(otherElement[0]) ||
    (Math.abs(element[0]) === Math.abs(otherElement[0]) && element[0] <= otherElement[0]);
  const otherwiseUsualOrder = () => element[0] <= otherElement[0];
  return match(kind)
    .with("slip", whenSlipOrder)
    .with("rat", "mediant", whenFractionOrder)
    .with("zig", whenZig)
    .otherwise(otherwiseUsualOrder);
};

export const less = (system: System, element: SystemElement, otherElement: SystemElement) =>
  lessOrEqual(system, element, otherElement) && !same(system, element, otherElement);

export const zeroOf = ({ kind }: System): SystemElement => (kind === "slip" ? [0, 0] : [0, 1]);

const whenSlipOne = (): SystemElement | null => [1, 0];
const otherwiseUnitOne = (): SystemElement | null => [1, 1];

/** The boat's "1" (the crew's claim when given, none for the even boat without a claim). */
export const oneOf = ({ one, kind }: System): SystemElement | null =>
  one !== undefined
    ? parseElement(one)
    : match(kind)
        .returnType<SystemElement | null>()
        .with("even", constant(null))
        .with("slip", whenSlipOne)
        .otherwise(otherwiseUnitOne);

/** A partner b with a + b = 0, or null when the boat has none. */
export const addInverse = (system: System, element: SystemElement): SystemElement | null => {
  const whenNaturalOpposite = () => (element[0] === 0 ? zeroOf(system) : null);
  const whenSlipOpposite = (): SystemElement => [element[1], element[0]];
  const whenFractionOpposite = (): SystemElement => [-element[0], element[1]];
  const otherwiseWrappedOpposite = (): SystemElement => [wrap(system, -element[0]), 1];
  return match<SystemKind, SystemElement | null>(system.kind)
    .with("nat", whenNaturalOpposite)
    .with("slip", whenSlipOpposite)
    .with("rat", "mediant", whenFractionOpposite)
    .otherwise(otherwiseWrappedOpposite);
};

const whenPositiveUnit = (): SystemElement => [1, 0];
const whenNegativeUnit = (): SystemElement => [0, 1];

/** A partner b with a × b = 1, or null when the boat has none. */
export const multiplyInverse = (system: System, element: SystemElement): SystemElement | null => {
  const whenNaturalReciprocal = (): SystemElement | null => (element[0] === 1 ? element : null);
  const whenIntegerReciprocal = (): SystemElement | null => (Math.abs(element[0]) === 1 ? element : null);
  const whenClockReciprocal = (): SystemElement | null => {
    const isWrapOfOne = (index: number) => wrap(system, element[0] * index) === 1;
    const partner = find(range(system.modulus ?? 1), isWrapOfOne);
    return partner === undefined ? null : [partner, 1];
  };
  const whenSlipReciprocal = (): SystemElement | null => {
    const isPositiveUnit = () => element[0] - element[1] === 1;
    const isNegativeUnit = () => element[0] - element[1] === -1;
    return match(element)
      .when(isPositiveUnit, whenPositiveUnit)
      .when(isNegativeUnit, whenNegativeUnit)
      .otherwise(constant(null));
  };
  const whenFractionReciprocal = (): SystemElement | null => (element[0] === 0 ? null : tidy([element[1], element[0]]));
  return match<SystemKind, SystemElement | null>(system.kind)
    .with("nat", whenNaturalReciprocal)
    .with("int", "zig", whenIntegerReciprocal)
    .with("even", constant(null))
    .with("mod", whenClockReciprocal)
    .with("slip", whenSlipReciprocal)
    .with("rat", "mediant", whenFractionReciprocal)
    .exhaustive();
};

/** Every value a ⊙ b of a clock boat, in order (to show that 1 never comes up). */
export const allResults = (system: System, element: SystemElement, isTimes: boolean) => {
  const combineWithNumber = (index: number) => (isTimes ? multiply : add)(system, element, [index, 1]);
  const writeResult = (otherElement: SystemElement) => showElement(system, otherElement);
  return map(sortBy(uniqBy(map(range(system.modulus ?? 1), combineWithNumber), 0), 0), writeResult);
};

export const finite = ({ kind }: System) => kind === "mod";
export const pairKind = isPair;
