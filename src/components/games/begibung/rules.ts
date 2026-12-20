import { constant, filter, find, flatMap, isMatch, map, some } from "lodash-es";
import { match } from "ts-pattern";
import type { PasangStep, Row } from "./types";
import { degree, Link, LinkStep, manyBelow, memberOf, membersOf, onBoard, Spot } from "./links";

/** Doubled members (more than one link) and loose members (none) of a board. */
export function flawsOf(step: LinkStep, links: Link[], up: number, low: number) {
  const rows: Row[] = step.rows;
  const createSpot = (row: number) => {
    const toMemberSpot = (member: string): Spot => ({ row, member });
    return map(membersOf(rows[row]), toMemberSpot);
  };
  const spots = flatMap([up, low], createSpot);
  const isMany = manyBelow(step, up, low);
  const isDoubledSpot = (spot: Spot) => degree(rows, links, up, low, spot) > 1 && !(isMany && spot.row === low);
  const ganda = filter(spots, isDoubledSpot);
  const isDegreeOfZero = (spot: Spot) => degree(rows, links, up, low, spot) === 0;
  const lepas = filter(spots, isDegreeOfZero);
  return { ganda, lepas };
}

/** What stops a board from being served: a doubled member first, then a loose one. */
export function serveFlaw(
  step: LinkStep,
  links: Link[],
  up: number,
  low: number
): { kind: "ganda" | "lepas"; spot: Spot } | null {
  const flaws = flawsOf(step, links, up, low);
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
export function composeOf(links: Link[], topItem: string): { mid: string; end: string } | null {
  const first = find(links, { up: 0, lower: 1, first: topItem });
  const second = first ? find(links, { up: 1, lower: 2, first: first.second }) : undefined;
  return first && second ? { mid: first.second, end: second.second } : null;
}

/** The other end of an item's link on a two-row board. */
export function partnerOf(links: Link[], row: number, id: string) {
  const isLinkOfItem = ({ up, first, second }: Link) => (row === up ? first === id : second === id);
  const link = find(links, isLinkOfItem);
  if (!link) return null;
  return row === link.up ? link.second : link.first;
}

export type Attempt =
  | { readonly kind: "ok"; readonly link: Link }
  | { readonly kind: "baris" }
  | { readonly kind: "belumSambung" }
  | { readonly kind: "sudah" }
  | { readonly kind: "bukanSendiri"; readonly up: number; readonly first: string; readonly second: string }
  | { readonly kind: "ganda"; readonly spot: Spot; readonly id: string; readonly other: string }
  | {
      readonly kind: "salahRantai";
      readonly first: string;
      readonly mid: string;
      readonly end: string;
      readonly second: string;
    };

export interface End {
  readonly row: number;
  readonly id: string;
}

/** Checks a new link between two items; `chained` means the straight top-to-bottom links are being drawn. */
export function attempt(step: LinkStep, links: Link[], end: End, otherEnd: End, isChained: boolean): Attempt {
  const [anotherEnd, low] = end.row < otherEnd.row ? [end, otherEnd] : [otherEnd, end];
  const gap = low.row - anotherEnd.row;
  if (isChained ? gap !== 2 : gap !== 1) return gap === 2 && !isChained ? { kind: "belumSambung" } : { kind: "baris" };
  const link: Link = { up: anotherEnd.row, lower: low.row, first: anotherEnd.id, second: low.id };
  const isSameLink = (existingLink: Link) => isMatch(existingLink, link);
  if (some(links, isSameLink)) return { kind: "sudah" };
  const rows: Row[] = step.rows;
  if (step.kind === "pasang" && step.own && memberOf(rows[0], anotherEnd.id) !== memberOf(rows[1], low.id))
    return { kind: "bukanSendiri", up: 0, first: anotherEnd.id, second: low.id };
  const top = { row: anotherEnd.row, member: memberOf(rows[anotherEnd.row], anotherEnd.id) };
  const bottom = { row: low.row, member: memberOf(rows[low.row], low.id) };
  const taken = (spot: Spot, id: string) => {
    const { row, member } = spot;
    const isLinkOfTakenMember = ({ first, second }: Link) =>
      (row === anotherEnd.row ? memberOf(rows[anotherEnd.row], first) : memberOf(rows[low.row], second)) === member;
    const other = find(onBoard(links, anotherEnd.row, low.row), isLinkOfTakenMember);
    return other
      ? { kind: "ganda" as const, spot, id, other: row === anotherEnd.row ? other.second : other.first }
      : null;
  };
  const via = isChained ? composeOf(links, anotherEnd.id) : null;
  if (via && via.end !== low.id)
    return { kind: "salahRantai", first: anotherEnd.id, mid: via.mid, end: via.end, second: low.id };
  const clash = taken(top, anotherEnd.id) ?? (manyBelow(step, anotherEnd.row, low.row) ? null : taken(bottom, low.id));
  return clash ?? { kind: "ok", link };
}

/** Blemishes: mistakes, counts given in to, and committed rules that failed. */
export const starsFor = (blemish: number) =>
  match(blemish)
    .returnType<1 | 2 | 3>()
    .when(constant(blemish === 0), constant(3))
    .when(constant(blemish <= 2), constant(2))
    .otherwise(constant(1));
