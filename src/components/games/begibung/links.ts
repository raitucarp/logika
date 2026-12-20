import { filter, find, map, uniq } from "lodash-es";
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
  readonly lower: number;
  readonly first: string;
  readonly second: string;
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

export const membersOf = ({ items }: Row) => {
  const createMember = ({ of, id }: Item) => of ?? id;
  return uniq(map(items, createMember));
};

/** True when the lower row of board (up, lo) may take several links (a list names a member many times). */
export const manyBelow = (step: LinkStep, up: number, low: number) =>
  step.kind === "rantai" && !!step.list && up === 0 && low >= 1;

export const onBoard = (links: Link[], up: number, low: number) => {
  const isLinkOnBoard = (link: Link) => link.up === up && link.lower === low;
  return filter(links, isLinkOnBoard);
};

/** How many links of board (up, lo) touch a member of row `row`. */
export function degree(rows: Row[], links: Link[], up: number, low: number, spot: Spot) {
  const { row, member } = spot;
  const touchesMember = ({ first, second }: Link) =>
    row === up ? memberOf(rows[up], first) === member : row === low && memberOf(rows[low], second) === member;
  return filter(onBoard(links, up, low), touchesMember).length;
}
