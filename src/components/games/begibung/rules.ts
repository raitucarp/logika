import { filter, find, flatMap, isEqual, map, some, uniq } from "lodash-es";
import type { Item, PasangStep, RantaiStep, Row } from "./types";

/**
 * Pure logic of the link boards. A link joins an item of an upper row to an
 * item of a lower row; a member is what an item stands for (two turns of a
 * list naming the same guest are one member). A board is a bijection when
 * every member on both sides has exactly one link. On finite rows, a board
 * with no doubled member, one side used up and the other with something
 * left proves the rows are not the same size, without counting.
 */

export interface Link {
  up: number;
  lo: number;
  a: string;
  b: string;
  locked?: boolean;
}

/** A member of a row (row index and member name). */
export interface Spot {
  row: number;
  member: string;
}

export type LinkStep = PasangStep | RantaiStep;

export const itemOf = (row: Row, id: string): Item | undefined => find(row.items, { id });
export const memberOf = (row: Row, id: string) => itemOf(row, id)?.of ?? id;
export const membersOf = (row: Row) => uniq(map(row.items, (i) => i.of ?? i.id));

/** True when the lower row of board (up, lo) may take several links (a list names a member many times). */
export const manyBelow = (step: LinkStep, up: number, lo: number) => step.kind === "rantai" && !!step.list && up === 0 && lo >= 1;

const onBoard = (links: Link[], up: number, lo: number) => filter(links, (l) => l.up === up && l.lo === lo);

/** How many links of board (up, lo) touch a member of row `row`. */
export function degree(rows: Row[], links: Link[], up: number, lo: number, s: Spot) {
  return filter(onBoard(links, up, lo), (l) =>
    s.row === up ? memberOf(rows[up], l.a) === s.member : s.row === lo && memberOf(rows[lo], l.b) === s.member
  ).length;
}

/** Doubled members (more than one link) and loose members (none) of a board. */
export function flawsOf(step: LinkStep, links: Link[], up: number, lo: number) {
  const rows: Row[] = step.rows;
  const spots = flatMap([up, lo], (row) => map(membersOf(rows[row]), (member): Spot => ({ row, member })));
  const many = manyBelow(step, up, lo);
  const ganda = filter(spots, (s) => degree(rows, links, up, lo, s) > 1 && !(many && s.row === lo));
  const lepas = filter(spots, (s) => degree(rows, links, up, lo, s) === 0);
  return { ganda, lepas };
}

/** What stops a board from being served: a doubled member first, then a loose one. */
export function serveFlaw(step: LinkStep, links: Link[], up: number, lo: number): { kind: "ganda" | "lepas"; spot: Spot } | null {
  const f = flawsOf(step, links, up, lo);
  if (f.ganda.length > 0) return { kind: "ganda", spot: f.ganda[0] };
  return f.lepas.length > 0 ? { kind: "lepas", spot: f.lepas[0] } : null;
}

export type Uneven =
  | { kind: "ok"; full: number; left: Spot }
  | { kind: "ganda"; spot: Spot }
  | { kind: "belum" }
  | { kind: "lengkap" };

/** Whether "Tak sama" is proved: no doubles, one row used up, the other with a member left over. */
export function unevenOf(step: PasangStep, links: Link[]): Uneven {
  const f = flawsOf(step, links, 0, 1);
  if (f.ganda.length > 0) return { kind: "ganda", spot: f.ganda[0] };
  const top = filter(f.lepas, { row: 0 });
  const bottom = filter(f.lepas, { row: 1 });
  if (top.length === 0 && bottom.length === 0) return { kind: "lengkap" };
  if (top.length > 0 && bottom.length > 0) return { kind: "belum" };
  return top.length > 0 ? { kind: "ok", full: 1, left: top[0] } : { kind: "ok", full: 0, left: bottom[0] };
}

/** Where the top item `a` ends after both boards: a → middle → bottom (null when a board is missing a link). */
export function composeOf(links: Link[], a: string): { mid: string; end: string } | null {
  const first = find(links, { up: 0, lo: 1, a });
  const second = first ? find(links, { up: 1, lo: 2, a: first.b }) : undefined;
  return first && second ? { mid: first.b, end: second.b } : null;
}

/** The other end of an item's link on a two-row board. */
export function partnerOf(links: Link[], row: number, id: string) {
  const l = find(links, (x) => (row === x.up ? x.a === id : x.b === id));
  return l ? (row === l.up ? l.b : l.a) : null;
}

export type Attempt =
  | { kind: "ok"; link: Link }
  | { kind: "baris" }
  | { kind: "belumSambung" }
  | { kind: "sudah" }
  | { kind: "bukanSendiri"; up: number; a: string; b: string }
  | { kind: "ganda"; spot: Spot; id: string; other: string }
  | { kind: "salahRantai"; a: string; mid: string; end: string; b: string };

export interface End {
  row: number;
  id: string;
}

/** Checks a new link between two items; `chained` means the straight top-to-bottom links are being drawn. */
export function attempt(step: LinkStep, links: Link[], p: End, q: End, chained: boolean): Attempt {
  const [hi, low] = p.row < q.row ? [p, q] : [q, p];
  const gap = low.row - hi.row;
  if (chained ? gap !== 2 : gap !== 1) return gap === 2 && !chained ? { kind: "belumSambung" } : { kind: "baris" };
  const link: Link = { up: hi.row, lo: low.row, a: hi.id, b: low.id };
  if (some(links, (l) => isEqual({ up: l.up, lo: l.lo, a: l.a, b: l.b }, link))) return { kind: "sudah" };
  const rows: Row[] = step.rows;
  if (step.kind === "pasang" && step.own && memberOf(rows[0], hi.id) !== memberOf(rows[1], low.id))
    return { kind: "bukanSendiri", up: 0, a: hi.id, b: low.id };
  const top = { row: hi.row, member: memberOf(rows[hi.row], hi.id) };
  const bottom = { row: low.row, member: memberOf(rows[low.row], low.id) };
  const taken = (s: Spot, id: string) => {
    const other = find(onBoard(links, hi.row, low.row), (l) => (s.row === hi.row ? memberOf(rows[hi.row], l.a) : memberOf(rows[low.row], l.b)) === s.member);
    return other ? { kind: "ganda" as const, spot: s, id, other: s.row === hi.row ? other.b : other.a } : null;
  };
  const via = chained ? composeOf(links, hi.id) : null;
  if (via && via.end !== low.id) return { kind: "salahRantai", a: hi.id, mid: via.mid, end: via.end, b: low.id };
  const clash = taken(top, hi.id) ?? (manyBelow(step, hi.row, low.row) ? null : taken(bottom, low.id));
  return clash ?? { kind: "ok", link };
}

/** Blemishes: mistakes, counts given in to, and committed rules that failed. */
export const starsFor = (blemish: number): 1 | 2 | 3 => (blemish === 0 ? 3 : blemish <= 2 ? 2 : 1);
