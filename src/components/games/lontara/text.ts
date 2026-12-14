import { compact, join, map, upperFirst } from "lodash-es";
import { match } from "ts-pattern";
import type { RoundInfo } from "./round";
import { freeSpelling, injective, leftFails, meets, preimages, rightFails, shared, unreached, ways } from "./rules";
import type { DemandKind, Dict, Labels } from "./types";

/** Turns the scribe's tables into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

type Cap = Capitalize<DemandKind>;
const cap = (k: DemandKind) => upperFirst(k) as Cap;
const per = <P extends "title" | "rule" | "explain" | "ok" | "how" | "whyLain">(labels: Labels, p: P, k: DemandKind) =>
  labels[`${p}${cap(k)}`];

/** "Belah, Kait dan Layar". */
export const listText = (labels: Labels, names: string[]) =>
  names.length <= 1 ? (names[0] ?? "") : `${join(names.slice(0, -1), labels.listJoin)}${labels.listLast}${names[names.length - 1]}`;

const who = (info: RoundInfo, labels: Labels, y: string) => listText(labels, map(preimages(info.table, y), info.name));

/** Puang Sitti's desk: the demand, its round trip in short, and the letter (or the sizes of the two rows). */
export function deskText(info: RoundInfo, labels: Labels) {
  const r = info.spec;
  const base = per(labels, "title", r.demand);
  const title = r.lain ? fill(labels.titleLain, { title: base }) : base;
  const letter = join(map(r.letter ?? [], info.name), labels.tripJoin);
  const line = !r.letter
    ? fill(labels.countLine, { n: r.signs.length, m: r.spellings.length })
    : fill(r.demand === "kanan" ? labels.letterSpellings : labels.letterSigns, { letter });
  return { title, sub: per(labels, "rule", r.demand), line };
}

/** What the letter asks for, read when it opens. */
export function introText(info: RoundInfo, labels: Labels) {
  const r = info.spec;
  return join(compact([fill(labels.roundIntro, { call: r.call }), per(labels, "explain", r.demand), r.lain ? labels.explainLain : null]), " ");
}

/** Why no dictionary can meet the letter (the right answer was Mustahil). */
export function whyImpossible(info: RoundInfo, labels: Labels) {
  const t = info.table;
  const k = info.demand.kind;
  if (ways(t, k) > 0 && info.demand.lain) return per(labels, "whyLain", k);
  const noLeft = k === "kiri" || (k === "dua" && !injective(t));
  const y = (noLeft ? shared(t) : unreached(t))[0] ?? "";
  return fill(noLeft ? labels.whyKiri : labels.whyKanan, { spell: info.name(y), who: who(info, labels, y) });
}

/** How the letter could have been met (a wrong Mustahil). */
export function howPossible(info: RoundInfo, labels: Labels, before: Dict) {
  const t = info.table;
  const k = info.demand.kind;
  const y = freeSpelling(t, k) ?? unreached(t)[0] ?? "";
  const vars = { spell: info.name(y), who: who(info, labels, y) };
  if (info.demand.lain && meets(t, k, before) && k !== "dua") return fill(k === "kiri" ? labels.howLainKiri : labels.howLainKanan, vars);
  return fill(per(labels, "how", k), vars);
}

/** The first thing a failed test shows: a sign or a spelling that did not come home, or a copy of the old dictionary. */
export function failText(info: RoundInfo, labels: Labels, g: Dict) {
  const t = info.table;
  const k = info.demand.kind;
  const x = k === "kanan" ? undefined : leftFails(t, g)[0];
  const y = k === "kiri" ? undefined : rightFails(t, g)[0];
  const n = info.name;
  if (x) return fill(labels.failKiri, { x: n(x), y: n(t.f[x]), z: n(g[t.f[x]] ?? "") });
  if (y) return fill(labels.failKanan, { y: n(y), x: n(g[y] ?? ""), w: n(t.f[g[y] ?? ""] ?? "") });
  return labels.failSame;
}

/** The letter carried there and back by the dictionary that passed. */
export function tripText(info: RoundInfo, labels: Labels, g: Dict) {
  const r = info.spec;
  const t = info.table;
  const ids = r.letter ?? [];
  const names = (xs: (string | undefined)[]) => join(map(xs, (v) => info.name(v ?? "")), labels.tripJoin);
  const legs = match(r.demand === "kanan")
    .with(true, () => [ids, map(ids, (y) => g[y]), map(ids, (y) => t.f[g[y] ?? ""])])
    .otherwise(() => [ids, map(ids, (x) => t.f[x]), map(ids, (x) => g[t.f[x]])]);
  return ids.length === 0 ? "" : fill(labels.okTrip, { from: names(legs[0]), mid: names(legs[1]), back: names(legs[2]) });
}

/** The success line of a passed letter. */
export const okText = (info: RoundInfo, labels: Labels) =>
  info.demand.lain ? fill(labels.okLain, { ok: per(labels, "ok", info.demand.kind) }) : per(labels, "ok", info.demand.kind);

/** Note shown when a sign is picked: its spelling under f. */
export const signNote = (info: RoundInfo, labels: Labels, x: string) =>
  fill(labels.noteSign, { sign: info.name(x), spell: info.name(info.table.f[x] ?? "") });

/** Note shown when a spelling is picked: who is spelled so, and its entry so far. */
export function cardNote(info: RoundInfo, labels: Labels, g: Dict, y: string) {
  const entry = g[y] ? info.name(g[y]) : labels.noteEmpty;
  const pre = preimages(info.table, y);
  return fill(pre.length ? labels.noteCard : labels.noteCardNone, { spell: info.name(y), who: who(info, labels, y), entry });
}
