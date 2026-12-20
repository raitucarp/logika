import { flatMap, keyBy } from "lodash-es";
import overlayData from "@/data/curriculum/overlay.json";
import { OPENLOGIC_PARTS, type PartNode, type SectionNode } from "@/data/catalog";
import type { CurriculumNode, CurriculumSection } from "./graph-types";
import type { ChapterNode } from "@/data/catalog/types";

export const { groups, paths, partMap } = overlayData;

export const PART_MAP: Readonly<Record<string, string>> = partMap;

const publishedKeyOf = (catalogPartId: string | undefined, texPath: string) => `${catalogPartId}|${texPath}`;

const createPartSection = ({ sections }: ChapterNode) => sections;

const livePublicationsOf = (part: PartNode) => {
  const { id: partId, chapters } = part;
  const partSections = flatMap(chapters, createPartSection);
  const isLive = ({ status }: SectionNode) => status === "live";
  const liveSections = partSections.filter(isLive);
  const createPublication = (section: SectionNode) => {
    const { texPath } = section;
    const key = publishedKeyOf(partId, texPath);
    return { key, section };
  };
  return liveSections.map(createPublication);
};

/** Published catalogue sections, keyed `catalogPartId|texPath`: one file may appear in two parts. */
const publishedByFile = keyBy(flatMap(OPENLOGIC_PARTS, livePublicationsOf), "key");

export const catalogSectionOf = (node: CurriculumNode, file: string): SectionNode | undefined => {
  const { part } = node;
  const publishedKey = publishedKeyOf(PART_MAP[part], file);
  return publishedByFile[publishedKey]?.section;
};

export const createCatalogEntries = (node: CurriculumNode) => {
  const { sections } = node;
  const createCatalogEntry = ({ id, file }: CurriculumSection): [string, SectionNode | undefined] => {
    const catalogSection = catalogSectionOf(node, file);
    return [id, catalogSection];
  };
  return sections.map(createCatalogEntry);
};
