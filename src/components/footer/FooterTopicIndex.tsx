import React from "react";
import { fromPairs, isEmpty, partition } from "lodash-es";
import {
  OPENLOGIC_PARTS,
  getLiveSections,
  getSectionUrl,
  type ChapterNode,
  type PartNode,
  type SectionNode,
} from "@/data/catalog";
import { DECORATIVE_ALT } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { container } from "@/components/ui/recipes";
import navCopy from "@/data/copy/navigation.json";
import { footerTopicIndex as s } from "./FooterTopicIndex.styles";

const { footer } = navCopy;
const { topicIndexHeading, soonCountSuffix, soonHeading, chapterPrefix, sectionCountSuffix } = footer;

/** The backdrop only decorates, so readers skip it and it loads when near. */
const BACKDROP_IMAGE = { "aria-hidden": true, loading: "lazy", decoding: "async" } as const;

type SectionNumbers = Readonly<Record<string, number>>;

interface NumberedChapter {
  readonly chapter: ChapterNode;
  readonly chapterNumber: number;
}

const isLive = ({ status }: { readonly status: string }) => status === "live";

const sectionNumberPair = ({ id }: SectionNode, sectionIndex: number): [string, number] => [id, sectionIndex + 1];

const numberChapter = (chapter: ChapterNode, chapterIndex: number): NumberedChapter => ({
  chapter,
  chapterNumber: chapterIndex + 1,
});

interface ChapterColumnProps extends NumberedChapter {
  readonly sectionNumbers: SectionNumbers;
}

function ChapterColumn({ chapter, chapterNumber, sectionNumbers }: ChapterColumnProps) {
  const { title, sections } = chapter;
  const liveSections = sections.filter(isLive);
  const chapterLabel = `${chapterPrefix} ${chapterNumber} · ${liveSections.length} ${sectionCountSuffix}`;
  const sectionItems = liveSections.map((section) => {
    const { id, title: sectionTitle } = section;
    const sectionUrl = getSectionUrl(section);
    return (
      <li key={id} className={s.item()}>
        <span className={s.num()}>{sectionNumbers[id]}</span>
        <AppLink href={sectionUrl} className={s.link()}>
          {sectionTitle}
        </AppLink>
      </li>
    );
  });
  return (
    <div>
      <div className={s.chapterNo()}>{chapterLabel}</div>
      <h3 className={s.chapterTitle()}>{title}</h3>
      <ol className={s.list()}>{sectionItems}</ol>
    </div>
  );
}

/** Chapters not open yet, listed by number and title without links; nothing when every chapter is open. */
function SoonChapters({ soonChapters }: { readonly soonChapters: readonly NumberedChapter[] }) {
  if (isEmpty(soonChapters)) return null;
  const soonCountLabel = `${soonChapters.length} ${soonCountSuffix}`;
  const soonItems = soonChapters.map(({ chapter: { id, title }, chapterNumber }) => (
    <li key={id} className={s.soonItem()}>
      {`${chapterPrefix} ${chapterNumber} · ${title}`}
    </li>
  ));
  return (
    <div>
      <div className={s.chapterNo()}>{soonCountLabel}</div>
      <h3 className={s.chapterTitle()}>{soonHeading}</h3>
      <ul className={s.list()}>{soonItems}</ul>
    </div>
  );
}

/** The part's illustration behind its band, when it has one. */
function PartBackdrop({ heroImage }: { readonly heroImage?: string }) {
  if (!heroImage) return null;
  return <img src={heroImage} alt={DECORATIVE_ALT} {...BACKDROP_IMAGE} className={s.backdrop()} />;
}

/** The index heading opens the first band, so the footer begins on the band, not a plain strip above it. */
function IndexHeading({ isFirstBand }: { readonly isFirstBand: boolean }) {
  if (!isFirstBand) return null;
  return <div className={s.heading()}>{topicIndexHeading}</div>;
}

interface PartBandProps {
  readonly part: PartNode;
  readonly isFirstBand: boolean;
  readonly sectionNumbers: SectionNumbers;
}

function PartBand({ part, isFirstBand, sectionNumbers }: PartBandProps) {
  const { slug, title, heroImage, chapters } = part;
  const partUrl = `/${slug}/`;
  const numberedChapters = chapters.map(numberChapter);
  const [openChapters, soonChapters] = partition(numberedChapters, ({ chapter }) => isLive(chapter));
  const chapterColumns = openChapters.map(({ chapter, chapterNumber }) => (
    <ChapterColumn key={chapter.id} chapter={chapter} chapterNumber={chapterNumber} sectionNumbers={sectionNumbers} />
  ));
  return (
    <section className={s.part()}>
      <PartBackdrop heroImage={heroImage} />
      <div className={container()}>
        <IndexHeading isFirstBand={isFirstBand} />
        <AppLink href={partUrl} className={s.partTitle()}>
          {title}
        </AppLink>
        <div className={s.grid()}>
          {chapterColumns}
          <SoonChapters soonChapters={soonChapters} />
        </div>
      </div>
    </section>
  );
}

/** Every open topic in the footer, grouped by part, then chapter; numbered as on the home page. */
export function FooterTopicIndex() {
  const sectionNumbers: SectionNumbers = fromPairs(getLiveSections().map(sectionNumberPair));
  const liveParts = OPENLOGIC_PARTS.filter(isLive);
  const partBands = liveParts.map((part, partIndex) => {
    const isFirstBand = partIndex === 0;
    return <PartBand key={part.id} part={part} isFirstBand={isFirstBand} sectionNumbers={sectionNumbers} />;
  });
  return (
    <nav aria-label={topicIndexHeading}>
      <div className={s.parts()}>{partBands}</div>
    </nav>
  );
}
