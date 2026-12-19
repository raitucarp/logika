import { filter, find, flatMap, isEqual, map, some, uniq } from "lodash-es";
import { match } from "ts-pattern";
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
  readonly up: number;
  readonly lo: number;
  readonly a: string;
  readonly b: string;
  readonly isLocked?: boolean;
}

/** A member of a row (row index and member name). */
export interface Spot {
  readonly row: number;
  readonly member: string;
}

export type LinkStep = PasangStep | RantaiStep;

export const itemOf = ({ items }: Row, id: string): Item | undefined => find(items, { id });
export const memberOf = (row: Row, id: string) => itemOf(row, id)?.of ?? id;
export const membersOf = ({ items }: Row) => uniq(map(items, ({ of, id }) => of ?? id));

/** True when the lower row of board (up, lo) may take several links (a list names a member many times). */
export const manyBelow = (step: LinkStep, up: number, lo: number) => step.kind === "rantai" && !!step.list && up === 0 && lo >= 1;

const onBoard = (links: Link[], up: number, lo: number) => filter(links, (link) => link.up === up && link.lo === lo);

/** How many links of board (up, lo) touch a member of row `row`. */
export function degree(rows: Row[], links: Link[], up: number, lo: number, spot: Spot) {
  const { row, member } = spot;
  return filter(onBoard(links, up, lo), ({ a, b }) =>
    row === up ? memberOf(rows[up], a) === member : row === lo && memberOf(rows[lo], b) === member
  ).length;
}

/** Doubled members (more than one link) and loose members (none) of a board. */
export function flawsOf(step: LinkStep, links: Link[], up: number, lo: number) {
  const rows: Row[] = step.rows;
  const spots = flatMap([up, lo], (row) => map(membersOf(rows[row]), (member): Spot => ({ row, member })));
  const isMany = manyBelow(step, up, lo);
  const ganda = filter(spots, (spot) => degree(rows, links, up, lo, spot) > 1 && !(isMany && spot.row === lo));
  const lepas = filter(spots, (spot) => degree(rows, links, up, lo, spot) === 0);
  return { ganda, lepas };
}

/** What stops a board from being served: a doubled member first, then a loose one. */
export function serveFlaw(step: LinkStep, links: Link[], up: number, lo: number): { kind: "ganda" | "lepas"; spot: Spot } | null {
  const flaws = flawsOf(step, links, up, lo);
  if (flaws.ganda.length > 0) return { kind: "ganda", spot: flaws.ganda[0] };
  return flaws.lepas.length > 0 ? { kind: "lepas", spot: flaws.lepas[0] } : null;
}

export type Uneven =
  | { readonly kind: "ok"; readonly full: number; readonly left: Spot }
  | { readonly kind: "ganda"; readonly spot: Spot }
  | { readonly kind: "belum" }
  | { readonly kind: "lengkap" };

/** Whether "Tak sama" is proved: no doubles, one row used up, the other with a member left over. */
export function unevenOf(step: PasangStep, links: Link[]): Uneven {
  const flaws = flawsOf(step, links, 0, 1);
  if (flaws.ganda.length > 0) return { kind: "ganda", spot: flaws.ganda[0] };
  const top = filter(flaws.lepas, { row: 0 });
  const bottom = filter(flaws.lepas, { row: 1 });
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
  const link = find(links, ({ up, a, b }) => (row === up ? a === id : b === id));
  if (!link) return null;
  return row === link.up ? link.b : link.a;
}

export type Attempt =
  | { readonly kind: "ok"; readonly link: Link }
  | { readonly kind: "baris" }
  | { readonly kind: "belumSambung" }
  | { readonly kind: "sudah" }
  | { readonly kind: "bukanSendiri"; readonly up: number; readonly a: string; readonly b: string }
  | { readonly kind: "ganda"; readonly spot: Spot; readonly id: string; readonly other: string }
  | { readonly kind: "salahRantai"; readonly a: string; readonly mid: string; readonly end: string; readonly b: string };

export interface End {
  readonly row: number;
  readonly id: string;
}

/** Checks a new link between two items; `chained` means the straight top-to-bottom links are being drawn. */
export function attempt(step: LinkStep, links: Link[], end: End, otherEnd: End, isChained: boolean): Attempt {
  const [hi, low] = end.row < otherEnd.row ? [end, otherEnd] : [otherEnd, end];
  const gap = low.row - hi.row;
  if (isChained ? gap !== 2 : gap !== 1) return gap === 2 && !isChained ? { kind: "belumSambung" } : { kind: "baris" };
  const link: Link = { up: hi.row, lo: low.row, a: hi.id, b: low.id };
  if (some(links, ({ up, lo, a, b }) => isEqual({ up, lo, a, b }, link))) return { kind: "sudah" };
  const rows: Row[] = step.rows;
  if (step.kind === "pasang" && step.own && memberOf(rows[0], hi.id) !== memberOf(rows[1], low.id))
    return { kind: "bukanSendiri", up: 0, a: hi.id, b: low.id };
  const top = { row: hi.row, member: memberOf(rows[hi.row], hi.id) };
  const bottom = { row: low.row, member: memberOf(rows[low.row], low.id) };
  const taken = (spot: Spot, id: string) => {
    const { row, member } = spot;
    const other = find(onBoard(links, hi.row, low.row), ({ a, b }) => (row === hi.row ? memberOf(rows[hi.row], a) : memberOf(rows[low.row], b)) === member);
    return other ? { kind: "ganda" as const, spot, id, other: row === hi.row ? other.b : other.a } : null;
  };
  const via = isChained ? composeOf(links, hi.id) : null;
  if (via && via.end !== low.id) return { kind: "salahRantai", a: hi.id, mid: via.mid, end: via.end, b: low.id };
  const clash = taken(top, hi.id) ?? (manyBelow(step, hi.row, low.row) ? null : taken(bottom, low.id));
  return clash ?? { kind: "ok", link };
}

/** Blemishes: mistakes, counts given in to, and committed rules that failed. */
export const starsFor = (blemish: number) => match(blemish)
  .returnType<1 | 2 | 3>()
  .when(() => blemish === 0, () => 3)
  .when(() => blemish <= 2, () => 2)
  .otherwise(() => 1);
