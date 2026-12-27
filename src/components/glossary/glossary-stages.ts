import { get, groupBy, map, uniqBy } from "lodash-es";
import type { GlossaryGroup, GlossaryPart } from "./glossaryData";

/** One stage of the book (a part) with the chapters of the glossary it holds. */
export interface GlossaryStage {
  readonly part: GlossaryPart;
  readonly groups: readonly GlossaryGroup[];
}

const readPart = ({ part }: GlossaryGroup) => part;
const readPartSlug = ({ slug }: GlossaryPart) => slug;
const readGroupPartSlug = (group: GlossaryGroup) => readPartSlug(readPart(group));

/** The chapters gathered under their stages, both in catalogue order; a stage without chapters is left out. */
export function stagesOf(groups: readonly GlossaryGroup[]): readonly GlossaryStage[] {
  const groupsByPart = groupBy(groups, readGroupPartSlug);
  const parts = uniqBy(map(groups, readPart), readPartSlug);
  const stageOf = (part: GlossaryPart): GlossaryStage => {
    const groups: readonly GlossaryGroup[] = get(groupsByPart, [readPartSlug(part)], []);
    return { part, groups };
  };
  return map(parts, stageOf);
}
