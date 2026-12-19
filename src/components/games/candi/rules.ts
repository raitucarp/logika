import { every, filter, find, includes, map, sortBy, split, trim, uniq } from "lodash-es";
import { match, P } from "ts-pattern";
import type { AltarRule, GateRule, ItemKey } from "./types";

/* ---------- items ---------- */

export const isPouch = (key: ItemKey) => key.startsWith("{");

/** Relics inside a pouch (`"{lada,pala}"` → `["lada", "pala"]`). */
export const pouchContents = (key: ItemKey): ItemKey[] =>
  isPouch(key) ? filter(map(split(key.slice(1, -1), ","), trim), Boolean) : [];

/** Canonical key: pouch contents sorted and deduplicated (sets ignore order). */
export const canonical = (raw: string): ItemKey => {
  const key = trim(raw);
  return isPouch(key) ? `{${sortBy(uniq(pouchContents(key))).join(",")}}` : key;
};

/* ---------- sets ---------- */

/** A ⊆ B ⟺ (∀x ∈ A) x ∈ B. */
export const isSubset = (a: ItemKey[], b: ItemKey[]) => every(a, (x) => includes(b, x));

/** First witness that A ⊄ B: some x ∈ A with x ∉ B. */
export const firstOutside = (a: ItemKey[], b: ItemKey[]) => find(a, (x) => !includes(b, x));

export const setId = (items: ItemKey[]) => sortBy(uniq(items)).join("|");

/* ---------- verdicts ---------- */

export type OkNote = "plain" | "self" | "empty";
export type Why =
  | "extra"
  | "missing"
  | "equal"
  | "notMember"
  | "notSet"
  | "pouchExtra"
  | "notInBase"
  | "duplicate"
  | "notLoose"
  | "locked";

export type Verdict = { readonly isOk: true; readonly note: OkNote } | { readonly isOk: false; readonly why: Why; readonly item?: ItemKey };

const pass = (note: OkNote = "plain"): Verdict => ({ isOk: true, note });
const fail = (why: Why, item?: ItemKey): Verdict => ({ isOk: false, why, item });

/** Does the bag pass a gate carved with G? */
export function gateVerdict(rule: GateRule, bag: ItemKey[], gate: ItemKey[]): Verdict {
  const extra = firstOutside(bag, gate);
  const missing = firstOutside(gate, bag);
  const subsetNote: OkNote = match(bag)
    .when(() => bag.length === 0, () => "empty" as const)
    .when(() => missing, () => "plain" as const)
    .otherwise(() => "self" as const);
  return match(rule)
    .with("bagian", () => (extra ? fail("extra", extra) : pass(subsetNote)))
    .with("kunci", () => (missing ? fail("missing", missing) : pass()))
    .with("sejati", () => match(extra)
      .when(() => extra, () => fail("extra", extra))
      .when(() => missing, () => pass(subsetNote))
      .otherwise(() => fail("equal")))
    .with("kembar", () => match(extra)
      .when(() => extra, () => fail("extra", extra))
      .when(() => missing, () => fail("missing", missing))
      .otherwise(() => pass()))
    .exhaustive();
}

/** Single-offering altars: ∈ A, ⊆ A, or both. */
export function altarVerdict(rule: Exclude<AltarRule, "kuasa">, set: ItemKey[], item: ItemKey): Verdict {
  const isCurrentlyPouch = isPouch(item);
  const facts = {
    isMemberCell: includes(set, item),
    isPouch: isCurrentlyPouch,
    outside: isCurrentlyPouch ? firstOutside(pouchContents(item), set) : undefined,
  };
  const subsetCheck = () =>
    match(facts)
      .with({ isPouch: false }, () => fail("notSet", item))
      .with({ outside: P.string }, ({ outside }) => fail("pouchExtra", outside))
      .otherwise(() => pass());
  return match(rule)
    .with("anggota", () => (facts.isMemberCell ? pass() : fail("notMember", item)))
    .with("bagian", subsetCheck)
    .with("anggota-bagian", () => (facts.isMemberCell ? subsetCheck() : fail("notMember", item)))
    .exhaustive();
}

/** Power-set trays hold loose relics of the base set, each at most once. */
export function trayVerdict(tray: ItemKey[], base: ItemKey[], item: ItemKey, isLocked: boolean): Verdict {
  return match({ isLocked, isPouch: isPouch(item), isInBase: includes(base, item), isDup: includes(tray, item) })
    .with({ isLocked: true }, () => fail("locked"))
    .with({ isPouch: true }, () => fail("notLoose", item))
    .with({ isInBase: false }, () => fail("notInBase", item))
    .with({ isDup: true }, () => fail("duplicate", item))
    .otherwise(() => pass());
}

/** Mistakes that cost a torch (the others are gentle reminders). */
export const isMistake = (why: Why) => includes(["extra", "missing", "equal", "notMember", "notSet", "pouchExtra", "notInBase"], why);

/* ---------- level state ---------- */

/** How many trays hold different subsets. */
export const distinctTrays = (trays: ItemKey[][]) => uniq(map(trays, setId)).length;

export interface AltarFacts {
  readonly rule: AltarRule;
  readonly items: ItemKey[];
}

/** Exit opens when every offering altar is filled and all trays differ. */
export function exitOpen(altars: AltarFacts[]): boolean {
  const trays = filter(altars, { rule: "kuasa" });
  const offerings = filter(altars, ({ rule }) => rule !== "kuasa");
  return every(offerings, ({ items }) => items.length > 0) && distinctTrays(map(trays, "items")) === trays.length;
}

/** Stars: 3 for par with no mistakes, 2 for a little slack, else 1. */
export function starsFor(moves: number, par: number, mistakes: number): 1 | 2 | 3 {
  return match({ isTidy: moves <= par, isClose: moves <= Math.ceil(par * 1.35), mistakes })
    .with({ isTidy: true, mistakes: 0 }, () => 3 as const)
    .with({ isClose: true, mistakes: P.when((m) => m <= 1) }, () => 2 as const)
    .otherwise(() => 1 as const);
}
