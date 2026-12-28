"use client";

import React from "react";
import { PiBookBookmarkDuotone } from "react-icons/pi";
import {
  FORMAT_SEQUENCE,
  getSectionFormats,
  getSectionUrl,
  type FormatDefinition,
  type FormatSlug,
  type SectionNode,
} from "@/data/catalog";
import { formatPoints } from "@/lib/gamification";
import formatsUiCopy from "@/data/copy/formats-ui.json";
import { ConceptCard, type TexConceptItem } from "./footnote/ConceptCard";
import { FormatNavigationBar } from "./footnote/FormatNavigationBar";
import { CompletionBanner } from "./footnote/CompletionBanner";
import {
  AlmanacAccordion,
  AlmanacAccordionContent,
  AlmanacAccordionItem,
  AlmanacAccordionTrigger,
  AppLink,
} from "@/components/ui/primitives";
import { container, iconStyle } from "@/components/ui/recipes";
import { READING_END } from "@/lib/analytics/watch-reading";
import { joinClassNames } from "@/lib/class-names";
import { conceptFootnote as conceptFootnoteStyles } from "./ConceptFootnote.styles";
import { useClaimFormatPoints } from "./use-claim-format-points";
import { find, findIndex, map } from "lodash-es";

export type { TexConceptItem } from "./footnote/ConceptCard";

const { footnote } = formatsUiCopy;
const { accordionTitlePrefix, accordionTitleSuffix, accordionNote, readMoreLink } = footnote;

const CLASS_NAMES = {
  root: joinClassNames(container({ width: "5xl" }), conceptFootnoteStyles.root()),
  concepts: "pt-4",
  trigger: "py-4",
  triggerIcon: iconStyle({ tone: "primary", shrink: true }),
  note: "text-xs text-ink-muted",
} as const;
/** One item that opens and closes again. */
const ACCORDION = { type: "single", collapsible: true } as const;
const ACCORDION_ITEM = "concept-footnote";

const formatOf = (formatSlug: FormatSlug): FormatDefinition => {
  const isFormatSlug = ({ slug }: FormatDefinition) => slug === formatSlug;
  const format = find(FORMAT_SEQUENCE, isFormatSlug);
  if (!format) throw new Error(`Unknown format: ${formatSlug}`);
  return format;
};

interface ConceptAccordionProps {
  readonly concepts: readonly TexConceptItem[];
  readonly studyUrl: string;
}

interface AccordionTitleProps {
  readonly conceptCount: number;
}

const AccordionTitle = ({ conceptCount }: AccordionTitleProps) => (
  <div className={conceptFootnoteStyles.triggerLabel()}>
    <PiBookBookmarkDuotone className={CLASS_NAMES.triggerIcon} />
    <span>{`${accordionTitlePrefix}${conceptCount}${accordionTitleSuffix}`}</span>
  </div>
);

const ReadMoreBar = ({ studyUrl }: Pick<ConceptAccordionProps, "studyUrl">) => (
  <div className={conceptFootnoteStyles.noteBar()}>
    <p className={CLASS_NAMES.note}>{accordionNote}</p>
    <AppLink href={studyUrl} className={conceptFootnoteStyles.readMore()}>
      {readMoreLink}
    </AppLink>
  </div>
);

/** The OpenLogic concepts behind the page, folded away until the reader opens them. */
function ConceptAccordion({ concepts, studyUrl }: ConceptAccordionProps) {
  const renderConceptCard = (concept: TexConceptItem) => <ConceptCard key={concept.id} concept={concept} />;
  const conceptCards = map(concepts, renderConceptCard);
  return (
    <AlmanacAccordion {...ACCORDION}>
      <AlmanacAccordionItem value={ACCORDION_ITEM}>
        <AlmanacAccordionTrigger className={CLASS_NAMES.trigger}>
          <AccordionTitle conceptCount={concepts.length} />
        </AlmanacAccordionTrigger>
        <AlmanacAccordionContent>
          <ReadMoreBar studyUrl={studyUrl} />
          <div className={conceptFootnoteStyles.grid()}>{conceptCards}</div>
        </AlmanacAccordionContent>
      </AlmanacAccordionItem>
    </AlmanacAccordion>
  );
}

interface ConceptFootnoteProps {
  readonly section: SectionNode;
  readonly formatSlug: FormatSlug;
  readonly concepts: readonly TexConceptItem[];
}

type FootnoteSectionProps = React.PropsWithChildren;

/** The block at the end of every reading, marked so analytics can tell the reader got this far. */
const FootnoteSection = ({ children }: FootnoteSectionProps) => (
  <section {...READING_END} className={CLASS_NAMES.root}>
    {children}
  </section>
);

type ConceptsBoxProps = React.ComponentProps<typeof ConceptAccordion>;

const ConceptsBox = ({ concepts, studyUrl }: ConceptsBoxProps) => (
  <div className={CLASS_NAMES.concepts}>
    <ConceptAccordion concepts={concepts} studyUrl={studyUrl} />
  </div>
);

export function ConceptFootnote({ section, formatSlug, concepts }: ConceptFootnoteProps) {
  const currentFormat = formatOf(formatSlug);
  const { isCompleted, claimPoints } = useClaimFormatPoints(section, currentFormat);
  const formatPointValue = formatPoints(section.id, formatSlug);
  const studyUrl = getSectionUrl(section, "pelajari");
  const offeredFormats = getSectionFormats(section);
  const formatNumber = findIndex(offeredFormats, { slug: formatSlug }) + 1;

  return (
    <FootnoteSection>
      <CompletionBanner
        currentFormat={currentFormat}
        formatNumber={formatNumber}
        formatCount={offeredFormats.length}
        points={formatPointValue}
        isCompleted={isCompleted}
        onClaimPoints={claimPoints}
      />
      <FormatNavigationBar section={section} formatSlug={formatSlug} />
      <ConceptsBox concepts={concepts} studyUrl={studyUrl} />
    </FootnoteSection>
  );
}
