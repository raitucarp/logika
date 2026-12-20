import { constant, every, filter, find, includes, map, sortBy, split, trim, uniq } from "lodash-es";
import { match, P } from "ts-pattern";
import type { AltarRule, GateRule, ItemKey } from "./types";

interface WhenWithOutsideInput {
  outside: string;
}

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
export const isSubset = (first: ItemKey[], second: ItemKey[]) => {
  const isInSecond = (x: string) => includes(second, x);
  return every(first, isInSecond);
};

/** First witness that A ⊄ B: some x ∈ A with x ∉ B. */
export const firstOutside = (first: ItemKey[], second: ItemKey[]) => {
  const isOutsideSecond = (x: string) => !includes(second, x);
  return find(first, isOutsideSecond);
};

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

export type Verdict =
  { readonly isOk: true; readonly note: OkNote } | { readonly isOk: false; readonly why: Why; readonly item?: ItemKey };

const pass = (note: OkNote = "plain"): Verdict => ({ isOk: true, note });
const fail = (why: Why, item?: ItemKey): Verdict => ({ isOk: false, why, item });

const whenLengthOfZero = () => "empty" as const;
const whenMissingPlain = () => "plain" as const;
const otherwiseSubsetNote = () => "self" as const;
const otherwiseEqualFails = () => fail("equal");
const otherwiseGatePasses = () => pass();

/** Does the bag pass a gate carved with G? */
export function gateVerdict(rule: GateRule, bag: ItemKey[], gate: ItemKey[]): Verdict {
  const extra = firstOutside(bag, gate);
  const missing = firstOutside(gate, bag);
  const subsetNote: OkNote = match(bag)
    .when(constant(bag.length === 0), whenLengthOfZero)
    .when(constant(missing), whenMissingPlain)
    .otherwise(otherwiseSubsetNote);
  const whenBagian = () => (extra ? fail("extra", extra) : pass(subsetNote));
  const whenKunci = () => (missing ? fail("missing", missing) : pass());
  const whenSejati = () => {
    const whenHasExtra = () => fail("extra", extra);
    const whenMissingPasses = () => pass(subsetNote);
    return match(extra)
      .when(constant(extra), whenHasExtra)
      .when(constant(missing), whenMissingPasses)
      .otherwise(otherwiseEqualFails);
  };
  const whenKembar = () => {
    const whenHasExtra = () => fail("extra", extra);
    const whenMissingFails = () => fail("missing", missing);
    return match(extra)
      .when(constant(extra), whenHasExtra)
      .when(constant(missing), whenMissingFails)
      .otherwise(otherwiseGatePasses);
  };
  return match(rule)
    .with("bagian", whenBagian)
    .with("kunci", whenKunci)
    .with("sejati", whenSejati)
    .with("kembar", whenKembar)
    .exhaustive();
}

const whenWithOutside = ({ outside }: WhenWithOutsideInput) => fail("pouchExtra", outside);

/** Single-offering altars: ∈ A, ⊆ A, or both. */
export function altarVerdict(rule: Exclude<AltarRule, "kuasa">, set: ItemKey[], item: ItemKey): Verdict {
  const isCurrentlyPouch = isPouch(item);
  const facts = {
    isMemberCell: includes(set, item),
    isPouch: isCurrentlyPouch,
    outside: isCurrentlyPouch ? firstOutside(pouchContents(item), set) : undefined,
  };
  const subsetCheck = () => {
    const whenNotPouch = () => fail("notSet", item);
    return match(facts)
      .with({ isPouch: false }, whenNotPouch)
      .with({ outside: P.string }, whenWithOutside)
      .otherwise(otherwiseGatePasses);
  };
  const whenAnggota = () => (facts.isMemberCell ? pass() : fail("notMember", item));
  const whenAnggotaBagian = () => (facts.isMemberCell ? subsetCheck() : fail("notMember", item));
  return match(rule)
    .with("anggota", whenAnggota)
    .with("bagian", subsetCheck)
    .with("anggota-bagian", whenAnggotaBagian)
    .exhaustive();
}

const whenLocked = () => fail("locked");

/** Power-set trays hold loose relics of the base set, each at most once. */
export function trayVerdict(tray: ItemKey[], base: ItemKey[], item: ItemKey, isLocked: boolean): Verdict {
  const whenPouch = () => fail("notLoose", item);
  const whenNotInBase = () => fail("notInBase", item);
  const whenDuplicate = () => fail("duplicate", item);
  return match({ isLocked, isPouch: isPouch(item), isInBase: includes(base, item), isDup: includes(tray, item) })
    .with({ isLocked: true }, whenLocked)
    .with({ isPouch: true }, whenPouch)
    .with({ isInBase: false }, whenNotInBase)
    .with({ isDup: true }, whenDuplicate)
    .otherwise(otherwiseGatePasses);
}

/** Mistakes that cost a torch (the others are gentle reminders). */
export const isMistake = (why: Why) =>
  includes(["extra", "missing", "equal", "notMember", "notSet", "pouchExtra", "notInBase"], why);

/* ---------- level state ---------- */
