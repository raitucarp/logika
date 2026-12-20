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
import navigationCopy from "@/data/copy/navigation.json";
import { footerTopicIndex as footerTopicIndexStyles } from "./FooterTopicIndex.styles";
import type {
  ChapterColumnProps,
  IndexHeadingProps,
  IsLiveInput,
  NumberedChapter,
  PartBackdropProps,
  PartBandProps,
  SectionNumbers,
  SoonChaptersProps,
} from "./footer-topic-index-types";

const { footer } = navigationCopy;
const { topicIndexHeading, soonCountSuffix, soonHeading, chapterPrefix, sectionCountSuffix } = footer;

/** The backdrop only decorates, so readers skip it and it loads when near. */
const BACKDROP_IMAGE = { "aria-hidden": true, loading: "lazy", decoding: "async" } as const;

const isLive = ({ status }: IsLiveInput) => status === "live";

const sectionNumberPair = ({ id }: SectionNode, sectionIndex: number): [string, number] => [id, sectionIndex + 1];

const numberChapter = (chapter: ChapterNode, chapterIndex: number): NumberedChapter => ({
  chapter,
  chapterNumber: chapterIndex + 1,
});

function ChapterColumn({ chapter, chapterNumber, sectionNumbers }: ChapterColumnProps) {
  const { title, sections } = chapter;
  const liveSections = sections.filter(isLive);
  const chapterLabel = `${chapterPrefix} ${chapterNumber} · ${liveSections.length} ${sectionCountSuffix}`;
  const renderSectionItem = (section: SectionNode) => {
    const { id, title: sectionTitle } = section;
    const sectionUrl = getSectionUrl(section);
    return (
      <li key={id} className={footerTopicIndexStyles.item()}>
        <span className={footerTopicIndexStyles.number()}>{sectionNumbers[id]}</span>
        <AppLink href={sectionUrl} className={footerTopicIndexStyles.link()}>
          {sectionTitle}
        </AppLink>
      </li>
    );
  };
  const sectionItems = liveSections.map(renderSectionItem);
  return (
    <div>
      <div className={footerTopicIndexStyles.chapterNo()}>{chapterLabel}</div>
      <h3 className={footerTopicIndexStyles.chapterTitle()}>{title}</h3>
      <ol className={footerTopicIndexStyles.list()}>{sectionItems}</ol>
    </div>
  );
}

const renderSoonItem = ({ chapter: { id, title }, chapterNumber }: NumberedChapter) => (
  <li key={id} className={footerTopicIndexStyles.soonItem()}>
    {`${chapterPrefix} ${chapterNumber} · ${title}`}
  </li>
);

/** Chapters not open yet, listed by number and title without links; nothing when every chapter is open. */
function SoonChapters({ soonChapters }: SoonChaptersProps) {
  if (isEmpty(soonChapters)) return null;
  const soonCountLabel = `${soonChapters.length} ${soonCountSuffix}`;
  const soonItems = soonChapters.map(renderSoonItem);
  return (
    <div>
      <div className={footerTopicIndexStyles.chapterNo()}>{soonCountLabel}</div>
      <h3 className={footerTopicIndexStyles.chapterTitle()}>{soonHeading}</h3>
      <ul className={footerTopicIndexStyles.list()}>{soonItems}</ul>
    </div>
  );
}

/** The part's illustration behind its band, when it has one. */
function PartBackdrop({ heroImage }: PartBackdropProps) {
  if (!heroImage) return null;
  return <img src={heroImage} alt={DECORATIVE_ALT} {...BACKDROP_IMAGE} className={footerTopicIndexStyles.backdrop()} />;
}

/** The index heading opens the first band, so the footer begins on the band, not a plain strip above it. */
function IndexHeading({ isFirstBand }: IndexHeadingProps) {
  if (!isFirstBand) return null;
  return <div className={footerTopicIndexStyles.heading()}>{topicIndexHeading}</div>;
}

const isLiveChapter = ({ chapter }: NumberedChapter) => isLive(chapter);

function PartBand({ part, isFirstBand, sectionNumbers }: PartBandProps) {
  const { slug, title, heroImage, chapters } = part;
  const partUrl = `/${slug}/`;
  const numberedChapters = chapters.map(numberChapter);
  const [openChapters, soonChapters] = partition(numberedChapters, isLiveChapter);
  const renderChapterColumn = ({ chapter, chapterNumber }: NumberedChapter) => (
    <ChapterColumn key={chapter.id} chapter={chapter} chapterNumber={chapterNumber} sectionNumbers={sectionNumbers} />
  );
  const chapterColumns = openChapters.map(renderChapterColumn);
  return (
    <section className={footerTopicIndexStyles.part()}>
      <PartBackdrop heroImage={heroImage} />
      <div className={container()}>
        <IndexHeading isFirstBand={isFirstBand} />
        <AppLink href={partUrl} className={footerTopicIndexStyles.partTitle()}>
          {title}
        </AppLink>
        <div className={footerTopicIndexStyles.grid()}>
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
  const renderPartBand = (part: PartNode, partIndex: number) => {
    const isFirstBand = partIndex === 0;
    return <PartBand key={part.id} part={part} isFirstBand={isFirstBand} sectionNumbers={sectionNumbers} />;
  };
  const partBands = liveParts.map(renderPartBand);
  return (
    <nav aria-label={topicIndexHeading}>
      <div className={footerTopicIndexStyles.parts()}>{partBands}</div>
    </nav>
  );
}
