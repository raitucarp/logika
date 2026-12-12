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

export type Verdict = { ok: true; note: OkNote } | { ok: false; why: Why; item?: ItemKey };

const pass = (note: OkNote = "plain"): Verdict => ({ ok: true, note });
const fail = (why: Why, item?: ItemKey): Verdict => ({ ok: false, why, item });

/** Does the bag pass a gate carved with G? */
export function gateVerdict(rule: GateRule, bag: ItemKey[], gate: ItemKey[]): Verdict {
  const extra = firstOutside(bag, gate);
  const missing = firstOutside(gate, bag);
  const subsetNote: OkNote = bag.length === 0 ? "empty" : missing ? "plain" : "self";
  return match(rule)
    .with("bagian", () => (extra ? fail("extra", extra) : pass(subsetNote)))
    .with("kunci", () => (missing ? fail("missing", missing) : pass()))
    .with("sejati", () => (extra ? fail("extra", extra) : missing ? pass(subsetNote) : fail("equal")))
    .with("kembar", () => (extra ? fail("extra", extra) : missing ? fail("missing", missing) : pass()))
    .exhaustive();
}

/** Single-offering altars: ∈ A, ⊆ A, or both. */
export function altarVerdict(rule: Exclude<AltarRule, "kuasa">, set: ItemKey[], item: ItemKey): Verdict {
  const pouch = isPouch(item);
  const facts = {
    member: includes(set, item),
    pouch,
    outside: pouch ? firstOutside(pouchContents(item), set) : undefined,
  };
  const subsetCheck = () =>
    match(facts)
      .with({ pouch: false }, () => fail("notSet", item))
      .with({ outside: P.string }, ({ outside }) => fail("pouchExtra", outside))
      .otherwise(() => pass());
  return match(rule)
    .with("anggota", () => (facts.member ? pass() : fail("notMember", item)))
    .with("bagian", subsetCheck)
    .with("anggota-bagian", () => (facts.member ? subsetCheck() : fail("notMember", item)))
    .exhaustive();
}

/** Power-set trays hold loose relics of the base set, each at most once. */
export function trayVerdict(tray: ItemKey[], base: ItemKey[], item: ItemKey, locked: boolean): Verdict {
  return match({ locked, pouch: isPouch(item), inBase: includes(base, item), dup: includes(tray, item) })
    .with({ locked: true }, () => fail("locked"))
    .with({ pouch: true }, () => fail("notLoose", item))
    .with({ inBase: false }, () => fail("notInBase", item))
    .with({ dup: true }, () => fail("duplicate", item))
    .otherwise(() => pass());
}

/** Mistakes that cost a torch (the others are gentle reminders). */
export const isMistake = (why: Why) => includes(["extra", "missing", "equal", "notMember", "notSet", "pouchExtra", "notInBase"], why);

/* ---------- level state ---------- */

/** How many trays hold different subsets. */
export const distinctTrays = (trays: ItemKey[][]) => uniq(map(trays, setId)).length;

export interface AltarFacts {
  rule: AltarRule;
  items: ItemKey[];
}

/** Exit opens when every offering altar is filled and all trays differ. */
export function exitOpen(altars: AltarFacts[]): boolean {
  const trays = filter(altars, { rule: "kuasa" });
  const offerings = filter(altars, (a) => a.rule !== "kuasa");
  return every(offerings, (a) => a.items.length > 0) && distinctTrays(map(trays, "items")) === trays.length;
}

/** Stars: 3 for par with no mistakes, 2 for a little slack, else 1. */
export function starsFor(moves: number, par: number, mistakes: number): 1 | 2 | 3 {
  return match({ tidy: moves <= par, close: moves <= Math.ceil(par * 1.35), mistakes })
    .with({ tidy: true, mistakes: 0 }, () => 3 as const)
    .with({ close: true, mistakes: P.when((m) => m <= 1) }, () => 2 as const)
    .otherwise(() => 1 as const);
}
