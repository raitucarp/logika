import { find, includes } from "lodash-es";

export const whenSoilAndRoot = () => "root" as const;

export const whenTrueParent = () => "ok" as const;

export const whenBelowSeed = () => "skip" as const;

export const otherwiseStranger = () => "stranger" as const;

export const firstBad = (picked: string[], good: string[]) => {
  const isWrongPick = (knotId: string) => !includes(good, knotId);
  return find(picked, isWrongPick);
};
