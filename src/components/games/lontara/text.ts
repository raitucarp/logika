import { compact, join, map, upperFirst } from "lodash-es";
import { match } from "ts-pattern";
import type { RoundInfo } from "./round";
import { freeSpelling, injective, leftFails, meets, preimages, rightFails, shared, unreached, ways } from "./rules";
import type { DemandKind, Dict, Labels } from "./types";

/** Turns the scribe's tables into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

const cap = (demandKind: DemandKind) => upperFirst(demandKind);
const per = <P extends "title" | "rule" | "explain" | "ok" | "how" | "whyLain">(labels: Labels, p: P, demandKind: DemandKind) =>
  labels[`${p}${cap(demandKind)}`];

/** "Belah, Kait dan Layar". */
export const listText = ({ listJoin, listLast }: Labels, names: string[]) =>
  names.length <= 1 ? (names[0] ?? "") : `${join(names.slice(0, -1), listJoin)}${listLast}${names[names.length - 1]}`;

const who = ({ table, name }: RoundInfo, labels: Labels, y: string) => listText(labels, map(preimages(table, y), name));

/** Puang Sitti's desk: the demand, its round trip in short, and the letter (or the sizes of the two rows). */
export function deskText(info: RoundInfo, labels: Labels) {
  const { titleLain, tripJoin, countLine, letterSpellings, letterSigns } = labels;
  const { spec, name } = info;
  const base = per(labels, "title", spec.demand);
  const title = spec.lain ? fill(titleLain, { title: base }) : base;
  const letter = join(map(spec.letter ?? [], name), tripJoin);
  const line = !spec.letter
    ? fill(countLine, { n: spec.signs.length, m: spec.spellings.length })
    : fill(spec.demand === "kanan" ? letterSpellings : letterSigns, { letter });
  return { title, sub: per(labels, "rule", spec.demand), line };
}

/** What the letter asks for, read when it opens. */
export function introText(info: RoundInfo, labels: Labels) {
  const { roundIntro, explainLain } = labels;
  const { spec } = info;
  return join(compact([fill(roundIntro, { call: spec.call }), per(labels, "explain", spec.demand), spec.lain ? explainLain : null]), " ");
}

/** Why no dictionary can meet the letter (the right answer was Mustahil). */
export function whyImpossible(info: RoundInfo, labels: Labels) {
  const { whyKiri, whyKanan } = labels;
  const { demand, name, table } = info;
  const { kind } = demand;
  if (ways(table, kind) > 0 && demand.lain) return per(labels, "whyLain", kind);
  const hasNoLeft = kind === "kiri" || (kind === "dua" && !injective(table));
  const y = (hasNoLeft ? shared(table) : unreached(table))[0] ?? "";
  return fill(hasNoLeft ? whyKiri : whyKanan, { spell: name(y), who: who(info, labels, y) });
}

/** How the letter could have been met (a wrong Mustahil). */
export function howPossible(info: RoundInfo, labels: Labels, before: Dict) {
  const { howLainKiri, howLainKanan } = labels;
  const { demand, name, table } = info;
  const { kind } = demand;
  const y = freeSpelling(table, kind) ?? unreached(table)[0] ?? "";
  const vars = { spell: name(y), who: who(info, labels, y) };
  if (demand.lain && meets(table, kind, before) && kind !== "dua") return fill(kind === "kiri" ? howLainKiri : howLainKanan, vars);
  return fill(per(labels, "how", kind), vars);
}

/** The first thing a failed test shows: a sign or a spelling that did not come home, or a copy of the old dictionary. */
export function failText(info: RoundInfo, labels: Labels, dict: Dict) {
  const { failKiri, failKanan, failSame } = labels;
  const { demand, name, table } = info;
  const { kind } = demand;
  const x = kind === "kanan" ? undefined : leftFails(table, dict)[0];
  const y = kind === "kiri" ? undefined : rightFails(table, dict)[0];
  const n = name;
  if (x) return fill(failKiri, { x: n(x), y: n(table.f[x]), z: n(dict[table.f[x]] ?? "") });
  if (y) return fill(failKanan, { y: n(y), x: n(dict[y] ?? ""), w: n(table.f[dict[y] ?? ""] ?? "") });
  return failSame;
}

/** The letter carried there and back by the dictionary that passed. */
export function tripText(info: RoundInfo, labels: Labels, dict: Dict) {
  const { tripJoin, okTrip } = labels;
  const { spec, table, name } = info;
  const ids = spec.letter ?? [];
  const names = (xs: (string | undefined)[]) => join(map(xs, (v) => name(v ?? "")), tripJoin);
  const legs = match(spec.demand === "kanan")
    .with(true, () => [ids, map(ids, (y) => dict[y]), map(ids, (y) => table.f[dict[y] ?? ""])])
    .otherwise(() => [ids, map(ids, (x) => table.f[x]), map(ids, (x) => dict[table.f[x]])]);
  return ids.length === 0 ? "" : fill(okTrip, { from: names(legs[0]), mid: names(legs[1]), back: names(legs[2]) });
}

/** The success line of a passed letter. */
export const okText = ({ demand }: RoundInfo, labels: Labels) =>
  demand.lain ? fill(labels.okLain, { ok: per(labels, "ok", demand.kind) }) : per(labels, "ok", demand.kind);

/** Note shown when a sign is picked: its spelling under f. */
export const signNote = ({ name, table }: RoundInfo, { noteSign }: Labels, x: string) =>
  fill(noteSign, { sign: name(x), spell: name(table.f[x] ?? "") });

/** Note shown when a spelling is picked: who is spelled so, and its entry so far. */
export function cardNote(info: RoundInfo, labels: Labels, dict: Dict, y: string) {
  const { noteEmpty, noteCard, noteCardNone } = labels;
  const { name, table } = info;
  const entry = dict[y] ? name(dict[y]) : noteEmpty;
  const pre = preimages(table, y);
  return fill(pre.length ? noteCard : noteCardNone, { spell: name(y), who: who(info, labels, y), entry });
}
