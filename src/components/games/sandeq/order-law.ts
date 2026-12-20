import { constant } from "lodash-es";
import { match } from "ts-pattern";
import { allResults, finite, lessOrEqual, same } from "./numbers";
import { type SystemElement, type System } from "./number-system";
import type { Outcome } from "./law-keys";

export const base = { isAgreed: true, isPre: true, isPost: true };

export interface OrderLawsContext {
  system: System;
  values: Record<string, string>;
  show: (element: SystemElement) => string;
  firstElement: SystemElement;
}

export const createOrderLaws = ({ system, values, show, firstElement }: OrderLawsContext) => {
  const equal = (element: SystemElement, otherElement: SystemElement): Outcome => {
    const isAgreed = same(system, element, otherElement);
    return {
      ...base,
      status: isAgreed ? "miss" : "hit",
      isAgreed,
      shownValues: { ...values, lhs: show(element), rhs: show(otherElement) },
    };
  };

  const ordered = (isPre: boolean, element: SystemElement, otherElement: SystemElement): Outcome => {
    const isAgreed = lessOrEqual(system, element, otherElement);
    const status: Outcome["status"] = match(isPre)
      .returnType<"miss" | "hit" | "unfair">()
      .when(constant(!isPre), constant("unfair"))
      .when(constant(isAgreed), constant("miss"))
      .otherwise(constant("hit"));
    return {
      ...base,
      status,
      unfair: isPre ? undefined : "premise",
      isAgreed,
      isPre,
      shownValues: { ...values, lhs: show(element), rhs: show(otherElement) },
    };
  };

  const inverse = (inverse: SystemElement | null, isTimes: boolean): Outcome => {
    const isFiniteSystem = () => finite(system);
    return {
      ...base,
      status: inverse ? "miss" : "hit",
      tail: match(inverse)
        .returnType<"list" | "none" | "yes" | undefined>()
        .when(constant(inverse), constant("yes"))
        .when(isFiniteSystem, constant("list"))
        .otherwise(constant("none")),
      isAgreed: !!inverse,
      shownValues: {
        ...values,
        inv: inverse ? show(inverse) : "",
        list: `{${allResults(system, firstElement, isTimes).join(", ")}}`,
      },
    };
  };

  return { equal, ordered, inverse };
};
