import { filter, fromPairs, map, partition } from "lodash-es";
import type { ReactNode } from "react";
import { OPENLOGIC_PARTS, getLiveSections, type ChapterNode, type PartNode, type SectionNode } from "@/data/catalog";
import { DECORATIVE_ALT } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { container, hueWash, hueWashStyleOf } from "@/components/ui/recipes";
import navigationCopy from "@/data/copy/navigation.json";
import { stageHueOf } from "@/data/stage-tints";
import { RouteIcon } from "@/components/navigation/RouteIcon";
import { ChapterColumn, SoonChapters } from "./FooterChapterColumns";
import { footerTopicIndex as footerTopicIndexStyles } from "./FooterTopicIndex.styles";
import { PreviewBadge } from "@/components/preview/PreviewMarks";
import { isPartPreview } from "@/data/section-preview";
import type {
  IndexHeadingProps,
  IsLiveInput,
  NumberedChapter,
  PartBackdropProps,
  PartBandProps,
  SectionNumbers,
} from "./footer-topic-index-types";

const { footer } = navigationCopy;
const { topicIndexHeading } = footer;

/** The backdrop only decorates, so readers skip it and it loads when near. */
const BACKDROP_IMAGE = { "aria-hidden": true, loading: "lazy", decoding: "async" } as const;

const isLive = ({ status }: IsLiveInput) => status === "live";

const sectionNumberPair = ({ id }: SectionNode, sectionIndex: number): [string, number] => [id, sectionIndex + 1];

const numberChapter = (chapter: ChapterNode, chapterIndex: number): NumberedChapter => ({
  chapter,
  chapterNumber: chapterIndex + 1,
});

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
const BAND_WASH = hueWash({ spread: "band" });

/** Each stage's band is washed faintly in the hue of its own illustration, so every stage keeps its own colour. */
function PartBand({ part, isFirstBand, sectionNumbers }: PartBandProps) {
  const { slug, title, heroImage, chapters } = part;
  const partUrl = `/${slug}/`;
  const numberedChapters = map(chapters, numberChapter);
  const [openChapters, soonChapters] = partition(numberedChapters, isLiveChapter);
  const renderChapterColumn = ({ chapter, chapterNumber }: NumberedChapter) => (
    <ChapterColumn key={chapter.id} chapter={chapter} chapterNumber={chapterNumber} sectionNumbers={sectionNumbers} />
  );
  const chapterColumns = map(openChapters, renderChapterColumn);
  const bandClassName = footerTopicIndexStyles.part({ className: BAND_WASH });
  const washStyle = hueWashStyleOf(stageHueOf(slug));
  const isPreview = isPartPreview(part);
  return (
    <section className={bandClassName} style={washStyle}>
      <PartBackdrop heroImage={heroImage} />
      <div className={container()}>
        <IndexHeading isFirstBand={isFirstBand} />
        <AppLink href={partUrl} className={footerTopicIndexStyles.partTitle()}>
          <RouteIcon href={partUrl} />
          {title} <PreviewBadge isPreview={isPreview} />
        </AppLink>
        <div className={footerTopicIndexStyles.grid()}>
          {chapterColumns}
          <SoonChapters soonChapters={soonChapters} />
        </div>
      </div>
    </section>
  );
}

interface IndexFrameProps {
  readonly children: ReactNode;
}

const IndexFrame = ({ children }: IndexFrameProps) => (
  <nav aria-label={topicIndexHeading}>
    <div className={footerTopicIndexStyles.parts()}>{children}</div>
  </nav>
);

/** Every open topic in the footer, grouped by part, then chapter; numbered as on the home page. */
export function FooterTopicIndex() {
  const sectionNumbers: SectionNumbers = fromPairs(map(getLiveSections(), sectionNumberPair));
  const liveParts = filter(OPENLOGIC_PARTS, isLive);
  const renderPartBand = (part: PartNode, partIndex: number) => {
    const isFirstBand = partIndex === 0;
    return <PartBand key={part.id} part={part} isFirstBand={isFirstBand} sectionNumbers={sectionNumbers} />;
  };
  const partBands = map(liveParts, renderPartBand);
  return <IndexFrame>{partBands}</IndexFrame>;
}
