import { get, groupBy, map, uniqBy } from "lodash-es";
import type { GlossaryDeckGroup } from "./glossary-deck-data";
import type { GlossaryPart } from "./glossaryData";

/** A chapter of the glossary, as far as its stage is concerned. */
interface StagedGroup {
  readonly part: GlossaryPart;
}

/** One stage of the book (a part) with the chapters of the glossary it holds. */
export interface GlossaryStage<Group extends StagedGroup = GlossaryDeckGroup> {
  readonly part: GlossaryPart;
  readonly groups: readonly Group[];
}

const readPart = ({ part }: StagedGroup) => part;
const readPartSlug = ({ slug }: GlossaryPart) => slug;
const readGroupPartSlug = (group: StagedGroup) => readPartSlug(readPart(group));

/** The chapters gathered under their stages, both in catalogue order; a stage without chapters is left out. */
export function stagesOf<Group extends StagedGroup>(groups: readonly Group[]): readonly GlossaryStage<Group>[] {
  const groupsByPart = groupBy(groups, readGroupPartSlug);
  const parts = uniqBy(map(groups, readPart), readPartSlug);
  const stageOf = (part: GlossaryPart): GlossaryStage<Group> => {
    const groups: readonly Group[] = get(groupsByPart, [readPartSlug(part)], []);
    return { part, groups };
  };
  return map(parts, stageOf);
}
