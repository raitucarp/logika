import { constant, every, includes, some } from "lodash-es";
import { P, match } from "ts-pattern";
import type { SetExpression } from "./types";

interface WhenWithUnionInput {
  union: SetExpression[];
}

interface WhenWithInterInput {
  inter: SetExpression[];
}

interface WhenWithDifferenceInput {
  difference: [SetExpression, SetExpression];
}

/** Membership test `x ∈ expr` for a plot watered by `wet`; `family` = flowing spring ids. */
export const member = (expression: SetExpression, wet: string[], family: string[]): boolean => {
  const whenSourceId = (id: string) => includes(wet, id);
  const whenUnion = () => {
    const isInWet = (id: string) => includes(wet, id);
    return some(family, isInWet);
  };
  const whenInter = () => {
    const isInWet = (id: string) => includes(wet, id);
    return family.length > 0 && every(family, isInWet);
  };
  const whenWithUnion = ({ union }: WhenWithUnionInput) => {
    const hasMemberInUnion = (expression: SetExpression) => member(expression, wet, family);
    return some(union, hasMemberInUnion);
  };
  const whenWithInter = ({ inter }: WhenWithInterInput) => {
    const hasMemberInUnion = (expression: SetExpression) => member(expression, wet, family);
    return every(inter, hasMemberInUnion);
  };
  const whenWithDifference = ({ difference: [firstExpression, secondExpression] }: WhenWithDifferenceInput) =>
    member(firstExpression, wet, family) && !member(secondExpression, wet, family);
  return match(expression)
    .with(P.string, whenSourceId)
    .with({ union: "*" }, whenUnion)
    .with({ inter: "*" }, whenInter)
    .with({ union: P.array() }, whenWithUnion)
    .with({ inter: P.array() }, whenWithInter)
    .with({ difference: P.array() }, whenWithDifference)
    .otherwise(constant(false));
};
