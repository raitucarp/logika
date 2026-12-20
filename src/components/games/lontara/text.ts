import { compact, join, map, upperFirst } from "lodash-es";
import { match } from "ts-pattern";
import type { RoundInformation } from "./round";
import { freeSpelling, meets, ways } from "./rules";
import { injective, leftFails, preimages, rightFails, shared, unreached } from "./table-checks";
import type { DemandKind, Dictionary, Labels } from "./types";

/** Turns the scribe's tables into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

const cap = (demandKind: DemandKind) => upperFirst(demandKind);
const per = <Prefix extends "title" | "rule" | "explain" | "ok" | "how" | "whyLain">(
  labels: Labels,
  prefix: Prefix,
  demandKind: DemandKind
) => labels[`${prefix}${cap(demandKind)}`];

/** "Belah, Kait dan Layar". */
export const listText = ({ listJoin, listLast }: Labels, names: string[]) =>
  names.length <= 1 ? (names[0] ?? "") : `${join(names.slice(0, -1), listJoin)}${listLast}${names[names.length - 1]}`;

const who = ({ table, name }: RoundInformation, labels: Labels, y: string) =>
  listText(labels, map(preimages(table, y), name));

/** Puang Sitti's desk: the demand, its round trip in short, and the letter (or the sizes of the two rows). */
export function deskText(information: RoundInformation, labels: Labels) {
  const { titleLain, tripJoin, countLine, letterSpellings, letterSigns } = labels;
  const { specification, name } = information;
  const base = per(labels, "title", specification.demand);
  const title = specification.lain ? fill(titleLain, { title: base }) : base;
  const letter = join(map(specification.letter ?? [], name), tripJoin);
  const line = !specification.letter
    ? fill(countLine, { n: specification.signs.length, m: specification.spellings.length })
    : fill(specification.demand === "kanan" ? letterSpellings : letterSigns, { letter });
  return { title, sub: per(labels, "rule", specification.demand), line };
}

/** What the letter asks for, read when it opens. */
export function introText(information: RoundInformation, labels: Labels) {
  const { roundIntro, explainLain } = labels;
  const { specification } = information;
  return join(
    compact([
      fill(roundIntro, { call: specification.call }),
      per(labels, "explain", specification.demand),
      specification.lain ? explainLain : null,
    ]),
    " "
  );
}

/** Why no dictionary can meet the letter (the right answer was Mustahil). */
export function whyImpossible(information: RoundInformation, labels: Labels) {
  const { whyKiri, whyKanan } = labels;
  const { demand, name, table } = information;
  const { kind } = demand;
  if (ways(table, kind) > 0 && demand.lain) return per(labels, "whyLain", kind);
  const hasNoLeft = kind === "kiri" || (kind === "dua" && !injective(table));
  const y = (hasNoLeft ? shared(table) : unreached(table))[0] ?? "";
  return fill(hasNoLeft ? whyKiri : whyKanan, { spell: name(y), who: who(information, labels, y) });
}

/** How the letter could have been met (a wrong Mustahil). */
export function howPossible(information: RoundInformation, labels: Labels, before: Dictionary) {
  const { howLainKiri, howLainKanan } = labels;
  const { demand, name, table } = information;
  const { kind } = demand;
  const y = freeSpelling(table, kind) ?? unreached(table)[0] ?? "";
  const variables = { spell: name(y), who: who(information, labels, y) };
  if (demand.lain && meets(table, kind, before) && kind !== "dua")
    return fill(kind === "kiri" ? howLainKiri : howLainKanan, variables);
  return fill(per(labels, "how", kind), variables);
}

/** The first thing a failed test shows: a sign or a spelling that did not come home, or a copy of the old dictionary. */
export function failText(information: RoundInformation, labels: Labels, dictionary: Dictionary) {
  const { failKiri, failKanan, failSame } = labels;
  const { demand, name, table } = information;
  const { kind } = demand;
  const x = kind === "kanan" ? undefined : leftFails(table, dictionary)[0];
  const y = kind === "kiri" ? undefined : rightFails(table, dictionary)[0];
  const nameOf = name;
  if (x)
    return fill(failKiri, {
      x: nameOf(x),
      y: nameOf(table.spellingOf[x]),
      z: nameOf(dictionary[table.spellingOf[x]] ?? ""),
    });
  if (y)
    return fill(failKanan, {
      y: nameOf(y),
      x: nameOf(dictionary[y] ?? ""),
      w: nameOf(table.spellingOf[dictionary[y] ?? ""] ?? ""),
    });
  return failSame;
}

/** The letter carried there and back by the dictionary that passed. */
export function tripText(information: RoundInformation, labels: Labels, dictionary: Dictionary) {
  const { tripJoin, okTrip } = labels;
  const { specification, table, name } = information;
  const ids = specification.letter ?? [];
  const names = (xValues: (string | undefined)[]) => {
    const nameXValue = (xValue: string | undefined) => name(xValue ?? "");
    return join(map(xValues, nameXValue), tripJoin);
  };
  const whenStartingFromSpellings = () => {
    const readEntrySign = (y: string) => dictionary[y];
    const spellEntrySign = (y: string) => table.spellingOf[dictionary[y] ?? ""];
    return [ids, map(ids, readEntrySign), map(ids, spellEntrySign)];
  };
  const otherwiseLegs = () => {
    const readSignSpelling = (x: string) => table.spellingOf[x];
    const readSignReturn = (x: string) => dictionary[table.spellingOf[x]];
    return [ids, map(ids, readSignSpelling), map(ids, readSignReturn)];
  };
  const legs = match(specification.demand === "kanan")
    .with(true, whenStartingFromSpellings)
    .otherwise(otherwiseLegs);
  return ids.length === 0 ? "" : fill(okTrip, { from: names(legs[0]), mid: names(legs[1]), back: names(legs[2]) });
}

/** The success line of a passed letter. */
export const okText = ({ demand }: RoundInformation, labels: Labels) =>
  demand.lain ? fill(labels.okLain, { ok: per(labels, "ok", demand.kind) }) : per(labels, "ok", demand.kind);

/** Note shown when a sign is picked: its spelling under f. */
export const signNote = ({ name, table }: RoundInformation, { noteSign }: Labels, x: string) =>
  fill(noteSign, { sign: name(x), spell: name(table.spellingOf[x] ?? "") });

/** Note shown when a spelling is picked: who is spelled so, and its entry so far. */
export function cardNote(information: RoundInformation, labels: Labels, dictionary: Dictionary, y: string) {
  const { noteEmpty, noteCard, noteCardNone } = labels;
  const { name, table } = information;
  const entry = dictionary[y] ? name(dictionary[y]) : noteEmpty;
  const pre = preimages(table, y);
  return fill(pre.length ? noteCard : noteCardNone, { spell: name(y), who: who(information, labels, y), entry });
}
