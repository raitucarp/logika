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
  readonly a: string;
  readonly b: string;
  readonly house: number;
  readonly ids: string[];
}

const issue = (kind: IssueKind, a = "", b = "", house = -1, ids: string[] = []): Issue => ({ kind, a, b, house, ids });

interface Built {
  readonly m: string[];
  readonly h: number;
}

export const builtOf = (houses: Houses): Built[] => compact(map(houses, (house, h) => (house ? { m: house, h } : null)));

/** Plot of the house a villager lives in (first one found), or -1. */
export const homeOf = (houses: Houses, id: string) => findIndex(houses, (house) => !!house && house.includes(id));

/** Every flaw, most basic first: uncovered, doubled, empty, kin apart, strangers together. */
export function issuesOf(ids: string[], houses: Houses, rel: Relation): Issue[] {
  const { classes, same } = rel;
  const built = builtOf(houses);
  const homes = (id: string) => uniq(map(filter(built, ({ m }) => m.includes(id)), "h"));
  const gate = map(
    filter(ids, (id) => homes(id).length === 0),
    (id) => issue("gate", id, "", -1, [id])
  );
  const overlap = map(
    filter(ids, (id) => sumBy(built, ({ m }) => countBy(m)[id] ?? 0) > 1),
    (id) => issue("overlap", id, "", -1, [id])
  );
  const empty = map(
    filter(built, ({ m }) => m.length === 0),
    ({ h }) => issue("empty", "", "", h)
  );
  const split = compact(
    map(classes, (cls) => {
      const housed = filter(cls, (id) => homes(id).length > 0);
      const a = housed[0] ?? "";
      const b = find(housed, (id) => homes(id)[0] !== homes(a)[0]);
      return b ? issue("split", a, b, homes(b)[0], housed) : null;
    })
  );
  const mixed = compact(
    map(built, ({ m, h }) => {
      const b = find(m, (x) => !same(x, m[0]));
      return b ? issue("mixed", m[0], b, h, uniq(m)) : null;
    })
  );
  return [...gate, ...overlap, ...empty, ...split, ...mixed];
}

/** The flaws of the most basic kind present: what an inspector should point at first. */
export function topIssues(issues: Issue[]) {
  const kind = issues[0]?.kind;
  const top = filter(issues, (issue) => issue.kind === kind);
  return { kind, top, ids: new Set(flatMap(top, "ids")), houses: new Set(map(top, "house")) };
}

export type PlaceError = { readonly kind: "stranger"; readonly other: string } | { readonly kind: "known"; readonly other: string; readonly plot: number } | null;

/** Judges moving `id` to `plot` at once (strict levels): a stranger in that house, or kin already living elsewhere. */
export function placeError(rel: Relation, houses: Houses, id: string, plot: number): PlaceError {
  const { same } = rel;
  const members = houses[plot];
  if (members) {
    const other = find(members, (member) => member !== id && !same(member, id));
    return other ? { kind: "stranger", other } : null;
  }
  const kin = find(builtOf(houses), ({ m }) => some(m, (x) => x !== id && same(x, id)));
  const other = kin ? find(kin.m, (x) => x !== id && same(x, id)) : undefined;
  return kin && other ? { kind: "known", other, plot: kin.h } : null;
}

/** Three stars: no mistake and no more moves than par; two: at most one mistake. */
export const starsFor = (mistakes: number, moves: number, par: number): 1 | 2 | 3 =>
  match({ isClean: mistakes === 0 && moves <= par, isFew: mistakes <= 1 })
    .with({ isClean: true }, () => 3 as const)
    .with({ isFew: true }, () => 2 as const)
    .otherwise(() => 1 as const);
