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
  kind: IssueKind;
  a: string;
  b: string;
  house: number;
  ids: string[];
}

const issue = (kind: IssueKind, a = "", b = "", house = -1, ids: string[] = []): Issue => ({ kind, a, b, house, ids });

interface Built {
  m: string[];
  h: number;
}

export const builtOf = (houses: Houses): Built[] => compact(map(houses, (m, h) => (m ? { m, h } : null)));

/** Plot of the house a villager lives in (first one found), or -1. */
export const homeOf = (houses: Houses, id: string) => findIndex(houses, (m) => !!m && m.includes(id));

/** Every flaw, most basic first: uncovered, doubled, empty, kin apart, strangers together. */
export function issuesOf(ids: string[], houses: Houses, rel: Relation): Issue[] {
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
    map(rel.classes, (cls) => {
      const housed = filter(cls, (id) => homes(id).length > 0);
      const a = housed[0] ?? "";
      const b = find(housed, (id) => homes(id)[0] !== homes(a)[0]);
      return b ? issue("split", a, b, homes(b)[0], housed) : null;
    })
  );
  const mixed = compact(
    map(built, ({ m, h }) => {
      const b = find(m, (x) => !rel.same(x, m[0]));
      return b ? issue("mixed", m[0], b, h, uniq(m)) : null;
    })
  );
  return [...gate, ...overlap, ...empty, ...split, ...mixed];
}

/** The flaws of the most basic kind present: what an inspector should point at first. */
export function topIssues(issues: Issue[]) {
  const kind = issues[0]?.kind;
  const top = filter(issues, (i) => i.kind === kind);
  return { kind, top, ids: new Set(flatMap(top, "ids")), houses: new Set(map(top, "house")) };
}

export type PlaceError = { kind: "stranger"; other: string } | { kind: "known"; other: string; plot: number } | null;

/** Judges moving `id` to `plot` at once (strict levels): a stranger in that house, or kin already living elsewhere. */
export function placeError(rel: Relation, houses: Houses, id: string, plot: number): PlaceError {
  const members = houses[plot];
  if (members) {
    const other = find(members, (m) => m !== id && !rel.same(m, id));
    return other ? { kind: "stranger", other } : null;
  }
  const kin = find(builtOf(houses), ({ m }) => some(m, (x) => x !== id && rel.same(x, id)));
  const other = kin ? find(kin.m, (x) => x !== id && rel.same(x, id)) : undefined;
  return kin && other ? { kind: "known", other, plot: kin.h } : null;
}

/** Three stars: no mistake and no more moves than par; two: at most one mistake. */
export const starsFor = (mistakes: number, moves: number, par: number): 1 | 2 | 3 =>
  match({ clean: mistakes === 0 && moves <= par, few: mistakes <= 1 })
    .with({ clean: true }, () => 3 as const)
    .with({ few: true }, () => 2 as const)
    .otherwise(() => 1 as const);
