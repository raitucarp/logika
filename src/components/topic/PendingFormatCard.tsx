import React from "react";
import { PiHourglassMediumBold } from "react-icons/pi";
import type { FormatDefinition, SectionNode } from "@/data/catalog";
import { ICON_SIZES } from "@/components/ui/attributes";
import { cardFooter, coverImage, heading, iconStyle } from "@/components/ui/recipes";
import { joinClassNames } from "@/lib/class-names";
import pagesCopy from "@/data/copy/pages.json";
import { FORMAT_ICONS, getFormatCardImage } from "./format-card-meta";
import { topicTableOfContentsGrid as gridStyles } from "../TopicTableOfContentsGrid.styles";
import { padStart } from "lodash-es";
import { TopicImage } from "@/components/preview/TopicImage";

const { pendingBadge, pendingNote } = pagesCopy.topic;
const INDEX_DIGITS = 2;
/** Shown, but not a way in. */
const UNAVAILABLE = { "aria-disabled": true } as const;
/** Pending formats have no picture of their own yet, so the card shows the topic's hero, faded. */
const PICTURE_FORMAT = "landing";

const CLASS_NAMES = {
  card: gridStyles.pendingCard(),
  image: coverImage({ className: gridStyles.pendingImage() }),
  formatIcon: iconStyle({ size: "3.5", tone: "amber" }),
  title: heading({ level: "sm", className: "leading-snug" }),
  footer: joinClassNames(cardFooter({ size: "sm" }), "text-[12px]"),
} as const;

interface PendingFormatCardProps {
  readonly section: SectionNode;
  readonly format: FormatDefinition;
}

/** The faded picture with the format's number and a "segera hadir" mark. */
function PendingCardMedia({ section, format }: PendingFormatCardProps) {
  const { slug, index } = format;
  const FormatIcon = FORMAT_ICONS[slug];
  const cardImage = getFormatCardImage(section, PICTURE_FORMAT);
  const formatNumber = padStart(String(index), INDEX_DIGITS, "0");
  const fallbackAlt = `${format.title} — ${section.title}`;
  return (
    <div className={gridStyles.media()}>
      <TopicImage source={cardImage} fallbackAlt={fallbackAlt} className={CLASS_NAMES.image} />
      <div className={gridStyles.scrim()} />
      <div className={gridStyles.indexBadge()}>
        <FormatIcon className={CLASS_NAMES.formatIcon} />
        <span>{formatNumber}</span>
      </div>
      <div className={gridStyles.pendingBadge()}>
        <PiHourglassMediumBold className={ICON_SIZES.xs} /> {pendingBadge}
      </div>
    </div>
  );
}

type PendingCardTextProps = Pick<PendingFormatCardProps, "format">;

const PendingCardText = ({ format: { title, description } }: PendingCardTextProps) => (
  <div>
    <h3 className={CLASS_NAMES.title}>{title}</h3>
    <p className={gridStyles.description()}>{description}</p>
  </div>
);

type CardFrameProps = React.PropsWithChildren;

/** The card itself: shaped like the others, marked as not available. */
const CardFrame = ({ children }: CardFrameProps) => (
  <div {...UNAVAILABLE} className={CLASS_NAMES.card}>
    {children}
  </div>
);

/** The words under the picture: the format, what it offers, and that it is still being prepared. */
const PendingCardBody = ({ format }: PendingCardTextProps) => (
  <div className={gridStyles.body()}>
    <PendingCardText format={format} />
    <div className={CLASS_NAMES.footer}>{pendingNote}</div>
  </div>
);

/** A format the topic does not offer yet: shown in its place on the contents page, but not a link. */
export function PendingFormatCard({ section, format }: PendingFormatCardProps) {
  return (
    <CardFrame>
      <PendingCardMedia section={section} format={format} />
      <PendingCardBody format={format} />
    </CardFrame>
  );
}
