import { find, isEmpty, map, reduce, replace, toPairs } from "lodash-es";
import type { InverseMember } from "@/data/schema/inverses-lab";

const fillPlaceholder = (accumulator: string, [slotName, slotValue]: [string, string | number]) =>
  replace(accumulator, new RegExp(`\\{\\{${slotName}\\}\\}`, "g"), String(slotValue));

/** Fills `{{slot}}` placeholders of a template. */
export const fill = (template: string, slots: Record<string, string | number>) =>
  reduce(toPairs(slots), fillPlaceholder, template);

/** Name of a member, falling back to its key. */
export const nameOf = (members: InverseMember[], id: string | undefined) =>
  id === undefined ? "?" : (find(members, { id })?.name ?? id);

/** KaTeX of a member: its own `tex`, else the key set upright. */
export const texOf = (members: InverseMember[], id: string | undefined) =>
  id === undefined ? "?" : (find(members, { id })?.tex ?? `\\text{${id}}`);

/** KaTeX of a finite set of members. */
export const setTexOf = (members: InverseMember[], ids: string[]) => {
  const readTex = (id: string) => texOf(members, id);
  return isEmpty(ids) ? "\\emptyset" : `\\{${map(ids, readTex).join(", ")}\\}`;
};
