import { difference, filter, find, includes, indexOf, isEmpty, join, map, reject, some, sortBy, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { FnbArrow, FnbMember } from "@/data/schema/function-basics-lab";

/** How many values an argument has: none (no arrow), one (a function needs this), or many. */
export type ArgStatus = "none" | "one" | "many";

export interface ArgReport {
  readonly id: string;
  /** Ids of the values, in the order of the daerah kawan. */
  readonly values: string[];
  readonly status: ArgStatus;
}

export interface MapReport {
  readonly args: ArgReport[];
  readonly missing: string[];
  readonly many: string[];
  readonly isFunction: boolean;
  /** Daerah hasil: the members of the daerah kawan that are someone's value. */
  readonly range: string[];
  /** Members of the daerah kawan that no argument reaches. */
  readonly unused: string[];
}

export const statusOf = (count: number): ArgStatus =>
  match(count)
    .with(0, () => "none" as const)
    .with(1, () => "one" as const)
    .otherwise(() => "many" as const);

/** Checks the one rule of a function: every argument has exactly one value. */
export function mapReport(domain: string[], codomain: string[], arrows: FnbArrow[]): MapReport {
  const args = map(domain, (id): ArgReport => {
    const values = sortBy(uniq(map(filter(arrows, { from: id }), "to")), (v) => indexOf(codomain, v));
    return { id, values, status: statusOf(values.length) };
  });
  const range = filter(codomain, (c) => some(arrows, ({ to, from }) => to === c && includes(domain, from)));
  const missing = map(filter(args, { status: "none" }), "id");
  const many = map(filter(args, { status: "many" }), "id");
  return { args, missing, many, isFunction: isEmpty(missing) && isEmpty(many), range, unused: difference(codomain, range) };
}

export const hasArrow = (arrows: FnbArrow[], from: string, to: string) => some(arrows, { from, to });

/** Adds the arrow from → to, or takes it away when it is already there. */
export const toggleArrow = (arrows: FnbArrow[], from: string, to: string): FnbArrow[] =>
  hasArrow(arrows, from, to) ? reject(arrows, { from, to }) : [...arrows, { from, to }];

/** Arrows in reading order: by argument, then by value. */
export const sortArrows = (domain: string[], codomain: string[], arrows: FnbArrow[]) =>
  sortBy(arrows, ({ from, to }) => indexOf(domain, from) * (codomain.length + 1) + indexOf(codomain, to));

export const nameOf = (members: FnbMember[], id: string) => find(members, { id })?.name || id;

export const namesOf = (members: FnbMember[], ids: string[], sep = ", ") => join(map(ids, (id) => nameOf(members, id)), sep);

/** `\{\langle x, y \rangle, …\}` for a list of arrows, `\emptyset` when there are none. */
export const arrowsTex = (arrows: FnbArrow[]) =>
  isEmpty(arrows) ? "\\emptyset" : `\\{${join(map(arrows, ({ from, to }) => `\\langle ${from}, ${to} \\rangle`), ", ")}\\}`;

/** `\{a, b, c\}` for a list of ids, `\emptyset` when empty. */
export const idsTex = (ids: string[]) => (isEmpty(ids) ? "\\emptyset" : `\\{${join(ids, ", ")}\\}`);

/** Fills `{{slot}}` markers of a template. */
export const fillSlots = (template: string, slots: Record<string, string | number>) =>
  template.replace(/\{\{(\w+)\}\}/g, (whole, key: string) => (key in slots ? String(slots[key]) : whole));
