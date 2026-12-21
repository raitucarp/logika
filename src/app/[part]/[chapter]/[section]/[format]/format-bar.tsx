import React from "react";
import { CrumbTrail, type CrumbTrailLook } from "@/components/navigation/Breadcrumbs";
import { AppLink } from "@/components/ui/primitives";
import { getSectionUrl, type FormatDefinition, type PartNode, type SectionNode } from "@/data/catalog";
import navigationCopy from "@/data/copy/navigation.json";
import { formatCrumbs } from "@/lib/seo/page-crumbs";
import { formatPage as formatPageStyles } from "./page.styles";

const { tocLink: tableOfContentsLink } = navigationCopy.formatPage;
const BAR_LOOK: CrumbTrailLook = "bar";

interface FormatBarProps {
  readonly part: PartNode;
  readonly section: SectionNode;
  readonly format: FormatDefinition;
}

interface BarFrameProps {
  readonly children: React.ReactNode;
}

const BarFrame = ({ children }: BarFrameProps) => (
  <div className={formatPageStyles.bar()}>
    <div className={formatPageStyles.barInner()}>{children}</div>
  </div>
);

interface TableOfContentsLinkProps {
  readonly section: SectionNode;
}

/** The way back to the topic's list of formats. */
function TableOfContentsLink({ section }: TableOfContentsLinkProps) {
  const sectionUrl = getSectionUrl(section);
  return (
    <AppLink href={sectionUrl} className={formatPageStyles.tableOfContentsLink()}>
      {tableOfContentsLink}
    </AppLink>
  );
}

/** The strip under the header: where this page sits in the book, and the way back to the topic's contents. */
export function FormatBar({ part, section, format }: FormatBarProps) {
  const crumbs = formatCrumbs(part, section, format);
  return (
    <BarFrame>
      <CrumbTrail crumbs={crumbs} look={BAR_LOOK} />
      <TableOfContentsLink section={section} />
    </BarFrame>
  );
}
