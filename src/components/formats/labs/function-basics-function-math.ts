import { difference, filter, find, includes, indexOf, isEmpty, join, map, reject, some, sortBy, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { FunctionBasicsArrow, FunctionBasicsMember } from "@/data/schema/function-basics-lab";

/** How many values an argument has: none (no arrow), one (a function needs this), or many. */
export type ArgumentStatus = "none" | "one" | "many";

export interface ArgumentReport {
  readonly id: string;
  /** Ids of the values, in the order of the daerah kawan. */
  readonly values: string[];
  readonly status: ArgumentStatus;
}

export interface MapReport {
  readonly argumentReports: ArgumentReport[];
  readonly missing: string[];
  readonly many: string[];
  readonly isFunction: boolean;
  /** Daerah hasil: the members of the daerah kawan that are someone's value. */
  readonly range: string[];
  /** Members of the daerah kawan that no argument reaches. */
  readonly unused: string[];
}

const whenZero = () => "none" as const;
const whenOne = () => "one" as const;
const otherwiseMany = () => "many" as const;

export const statusOf = (count: number): ArgumentStatus =>
  match(count).with(0, whenZero).with(1, whenOne).otherwise(otherwiseMany);

/** Checks the one rule of a function: every argument has exactly one value. */
export function mapReport(domain: string[], codomain: string[], arrows: FunctionBasicsArrow[]): MapReport {
  const createArgumentReport = (id: string): ArgumentReport => {
    const readIndex = (valueId: string) => indexOf(codomain, valueId);
    const values = sortBy(uniq(map(filter(arrows, { from: id }), "to")), readIndex);
    return { id, values, status: statusOf(values.length) };
  };
  const argumentReports = map(domain, createArgumentReport);
  const isReachedMember = (member: string) => {
    const pointsToMember = ({ to, from }: FunctionBasicsArrow) => to === member && includes(domain, from);
    return some(arrows, pointsToMember);
  };
  const range = filter(codomain, isReachedMember);
  const missing = map(filter(argumentReports, { status: "none" }), "id");
  const many = map(filter(argumentReports, { status: "many" }), "id");
  return {
    argumentReports,
    missing,
    many,
    isFunction: isEmpty(missing) && isEmpty(many),
    range,
    unused: difference(codomain, range),
  };
}

export const hasArrow = (arrows: FunctionBasicsArrow[], from: string, to: string) => some(arrows, { from, to });

/** Adds the arrow from → to, or takes it away when it is already there. */
export const toggleArrow = (arrows: FunctionBasicsArrow[], from: string, to: string): FunctionBasicsArrow[] =>
  hasArrow(arrows, from, to) ? reject(arrows, { from, to }) : [...arrows, { from, to }];

/** Arrows in reading order: by argument, then by value. */
export const sortArrows = (domain: string[], codomain: string[], arrows: FunctionBasicsArrow[]) => {
  const measureReadingOrder = ({ from, to }: FunctionBasicsArrow) =>
    indexOf(domain, from) * (codomain.length + 1) + indexOf(codomain, to);
  return sortBy(arrows, measureReadingOrder);
};

export const nameOf = (members: FunctionBasicsMember[], id: string) => find(members, { id })?.name || id;

export const namesOf = (members: FunctionBasicsMember[], ids: string[], separator = ", ") => {
  const nameOfId = (id: string) => nameOf(members, id);
  return join(map(ids, nameOfId), separator);
};

/** `\{\langle x, y \rangle, …\}` for a list of arrows, `\emptyset` when there are none. */
export const arrowsTex = (arrows: FunctionBasicsArrow[]) => {
  const writeArrowTex = ({ from, to }: FunctionBasicsArrow) => `\\langle ${from}, ${to} \\rangle`;
  return isEmpty(arrows) ? "\\emptyset" : `\\{${join(map(arrows, writeArrowTex), ", ")}\\}`;
};

/** `\{a, b, c\}` for a list of ids, `\emptyset` when empty. */
export const idsTex = (ids: string[]) => (isEmpty(ids) ? "\\emptyset" : `\\{${join(ids, ", ")}\\}`);

/** Fills `{{slot}}` markers of a template. */
export const fillSlots = (template: string, slots: Record<string, string | number>) => {
  const fillSlot = (whole: string, key: string) => (key in slots ? String(slots[key]) : whole);
  return template.replace(/\{\{(\w+)\}\}/g, fillSlot);
};
