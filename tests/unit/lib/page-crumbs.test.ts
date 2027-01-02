import { flatMap, last, map, take } from "lodash-es";
import { describe, expect, it } from "vitest";
import { getLiveSections, getPartBySlug, getSectionFormats, getSectionUrl } from "@/data/catalog";
import type { FormatDefinition, PartNode, SectionNode } from "@/data/catalog/types";
import { topicCardsFor } from "@/data/topic-cards";
import { formatCrumbs, sectionCrumbs } from "@/lib/seo/page-crumbs";
import { formatCopy } from "@/lib/seo/route-seo-copy";

interface FormatPage {
  readonly part: PartNode;
  readonly section: SectionNode;
  readonly formatDefinition: FormatDefinition;
}

const partOf = (section: SectionNode) => getPartBySlug(section.partSlug)!;
const formatPagesOf = (section: SectionNode): FormatPage[] => {
  const formatPageOf = (formatDefinition: FormatDefinition) => ({ part: partOf(section), section, formatDefinition });
  return map(getSectionFormats(section), formatPageOf);
};
const FORMAT_PAGES = flatMap(getLiveSections(), formatPagesOf);

describe("jejak halaman", () => {
  it("mencakup ke-5266 halaman bentuk materi", () => {
    expect(FORMAT_PAGES).toHaveLength(5266);
  });

  it("berakhir dengan judul asli halaman, bukan nama bentuk materinya", () => {
    const endingOf = ({ part, section, formatDefinition }: FormatPage) => {
      const ending = last(formatCrumbs(part, section, formatDefinition))!.name;
      const ownTitle = topicCardsFor(section.slug)?.cards[formatDefinition.slug]?.title;
      return { ending, ownTitle, formatNames: [formatDefinition.title, formatCopy(formatDefinition).label] };
    };
    const endings = map(FORMAT_PAGES, endingOf);
    const fallsBackOrNamesFormat = ({ ending, ownTitle, formatNames }: ReturnType<typeof endingOf>) =>
      ending !== ownTitle || formatNames.includes(ending);
    expect(endings.filter(fallsBackOrNamesFormat)).toEqual([]);
  });

  it("menautkan setiap langkah kecuali halaman yang sedang dibuka, lewat bab", () => {
    const [{ part, section, formatDefinition }] = FORMAT_PAGES;
    const crumbs = formatCrumbs(part, section, formatDefinition);
    const paths = map(crumbs, "path");
    const sectionPath = `${getSectionUrl(section)}/`;
    expect(paths).toEqual(["/", `/${part.slug}/`, `/${part.slug}/${section.chapterSlug}/`, sectionPath, undefined]);
    expect(sectionCrumbs(part, section)).toEqual([...take(crumbs, 3), { name: section.title }]);
  });
});
