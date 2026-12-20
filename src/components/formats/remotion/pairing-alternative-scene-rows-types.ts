import { map, split, toNumber, trim } from "lodash-es";

export type Pair = ReturnType<typeof pairOf>;

const parsePairNumber = (part: string) => toNumber(trim(part));

export const pairOf = (raw: string | undefined, fallback: string) => {
  const [clan, rower] = map(split(raw ?? fallback, ","), parsePairNumber);
  return { first: clan, second: rower };
};

export interface ColumnHeadsProps {
  readonly odds: number;
}
