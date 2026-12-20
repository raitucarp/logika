import { constant, every, includes } from "lodash-es";
import { match } from "ts-pattern";
import type { Compare, Specification } from "./types";

export const number = ({ members }: Specification, index: number) => Number(members[index]);

export const compare = (quantity: number, { operation, threshold }: Compare) =>
  match(operation)
    .with("<", constant(quantity < threshold))
    .with("<=", constant(quantity <= threshold))
    .with(">", constant(quantity > threshold))
    .with(">=", constant(quantity >= threshold))
    .with("=", constant(quantity === threshold))
    .exhaustive();

export const isSubset = ({ sets }: Specification, index: number, otherIndex: number) => {
  const isInOtherSet = (member: string) => includes(sets?.[otherIndex] ?? [], member);
  return every(sets?.[index] ?? [], isInOtherSet);
};

export const whenFailedZeroAndFast = () => 3 as const;

export const whenFailedCountBelowOne = () => 2 as const;

export const otherwiseOneStar = () => 1 as const;
