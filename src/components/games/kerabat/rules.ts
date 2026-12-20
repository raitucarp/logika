import { compact, countBy, filter, find, findIndex, flatMap, map, some, sumBy, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { Relation } from "./relation";

/**
 * Pure rules of the village. The houses must form the partition of A
 * that R induces: every villager in exactly one house (the houses cover A
 * and never overlap), no empty house (a class [x] always holds x), kin always
 * under one roof ([x] = [y] when Rxy) and non-kin never ([x] ≠ [y] otherwise).
 */

/** Members per plot; `null` where no house stands. */
export type Houses = (string[] | null)[];

export type IssueKind = "gate" | "overlap" | "empty" | "split" | "mixed";

/** What breaks the partition: who (a, b), which house, and every villager it involves. */
export interface Issue {
  readonly kind: IssueKind;
  readonly first: string;
  readonly second: string;
  readonly house: number;
  readonly ids: string[];
}

const issue = (kind: IssueKind, first = "", second = "", house = -1, ids: string[] = []): Issue => ({
  kind,
  first,
  second,
  house,
  ids,
});

interface Built {
  readonly members: string[];
  readonly house: number;
}

const createBuiltHouse = (house: string[] | null, index: number) => (house ? { members: house, house: index } : null);

export const builtOf = (houses: Houses): Built[] => compact(map(houses, createBuiltHouse));

/** Plot of the house a villager lives in (first one found), or -1. */
export const homeOf = (houses: Houses, id: string) => {
  const holdsVillager = (house: string[] | null) => !!house && house.includes(id);
  return findIndex(houses, holdsVillager);
};

const createGateIssue = (id: string) => issue("gate", id, "", -1, [id]);
const createOverlapIssue = (id: string) => issue("overlap", id, "", -1, [id]);
const isEmptyHouse = ({ members }: Built) => members.length === 0;
const createEmptyIssue = ({ house }: Built) => issue("empty", "", "", house);

/** Every flaw, most basic first: uncovered, doubled, empty, kin apart, strangers together. */
export function issuesOf(ids: string[], houses: Houses, relation: Relation): Issue[] {
  const { classes, same } = relation;
  const built = builtOf(houses);
  const homes = (id: string) => {
    const isInMembers = ({ members }: Built) => members.includes(id);
    return uniq(map(filter(built, isInMembers), "house"));
  };
  const isHomeless = (id: string) => homes(id).length === 0;
  const gate = map(filter(ids, isHomeless), createGateIssue);
  const isSumByAboveOne = (id: string) => {
    const countVillagerCopies = ({ members }: Built) => countBy(members)[id] ?? 0;
    return sumBy(built, countVillagerCopies) > 1;
  };
  const overlap = map(filter(ids, isSumByAboveOne), createOverlapIssue);
  const empty = map(filter(built, isEmptyHouse), createEmptyIssue);
  const findSplitIssue = (kinClass: string[]) => {
    const isLengthAboveZero = (id: string) => homes(id).length > 0;
    const housed = filter(kinClass, isLengthAboveZero);
    const first = housed[0] ?? "";
    const livesElsewhere = (id: string) => homes(id)[0] !== homes(first)[0];
    const second = find(housed, livesElsewhere);
    return second ? issue("split", first, second, homes(second)[0], housed) : null;
  };
  const split = compact(map(classes, findSplitIssue));
  const findMixedIssue = ({ members, house }: Built) => {
    const isStrangerToFirst = (x: string) => !same(x, members[0]);
    const stranger = find(members, isStrangerToFirst);
    return stranger ? issue("mixed", members[0], stranger, house, uniq(members)) : null;
  };
  const mixed = compact(map(built, findMixedIssue));
  return [...gate, ...overlap, ...empty, ...split, ...mixed];
}

/** The flaws of the most basic kind present: what an inspector should point at first. */
export function topIssues(issues: Issue[]) {
  const kind = issues[0]?.kind;
  const isKind = (issue: Issue) => issue.kind === kind;
  const top = filter(issues, isKind);
  return { kind, top, ids: new Set(flatMap(top, "ids")), houses: new Set(map(top, "house")) };
}

export type PlaceError =
  | { readonly kind: "stranger"; readonly other: string }
  | { readonly kind: "known"; readonly other: string; readonly plot: number }
  | null;

/** Judges moving `id` to `plot` at once (strict levels): a stranger in that house, or kin already living elsewhere. */
export function placeError(relation: Relation, houses: Houses, id: string, plot: number): PlaceError {
  const { same } = relation;
  const members = houses[plot];
  if (members) {
    const isStranger = (member: string) => member !== id && !same(member, id);
    const other = find(members, isStranger);
    return other ? { kind: "stranger", other } : null;
  }
  const housesKin = ({ members }: Built) => {
    const isKin = (x: string) => x !== id && same(x, id);
    return some(members, isKin);
  };
  const kin = find(builtOf(houses), housesKin);
  const isKin = (x: string) => x !== id && same(x, id);
  const other = kin ? find(kin.members, isKin) : undefined;
  return kin && other ? { kind: "known", other, plot: kin.house } : null;
}

const whenClean = () => 3 as const;
const whenFew = () => 2 as const;
const otherwiseOneStar = () => 1 as const;

/** Three stars: no mistake and no more moves than par; two: at most one mistake. */
export const starsFor = (mistakes: number, moves: number, parent: number): 1 | 2 | 3 =>
  match({ isClean: mistakes === 0 && moves <= parent, isFew: mistakes <= 1 })
    .with({ isClean: true }, whenClean)
    .with({ isFew: true }, whenFew)
    .otherwise(otherwiseOneStar);
