import React from "react";
import { GiPaintBrush } from "react-icons/gi";
import { SiteImage } from "@/components/ui/SiteImage";
import { DECORATIVE_ALT, ICON_SIZES, IS_HIDDEN_FROM_READERS, LAZY_LOADING } from "@/components/ui/attributes";
import previewCopy from "@/data/copy/preview.json";
import { previewStandInOf } from "@/data/section-preview";
import { joinClassNames } from "@/lib/class-names";
import { previewStyles } from "./preview.styles";

const { pendingIllustration } = previewCopy;
const STAND_IN_CLASS_NAME = previewStyles.standIn();
const CAPTION_CLASS_NAME = previewStyles.caption();

type TopicImageProps = React.ComponentProps<typeof SiteImage>;

interface PendingIllustrationProps {
  /** The part's hero, shown greyed behind the caption. */
  readonly standIn: string;
  /** The slot's own size and rounding, so the frame takes the picture's place exactly. */
  readonly className?: string;
}

interface PendingFrameProps {
  readonly className: string;
  readonly children: React.ReactNode;
}

/** The paper frame, a span so it may sit wherever a picture may. */
const PendingFrame = ({ className, children }: PendingFrameProps) => <span className={className}>{children}</span>;

/** The part's hero, decorative: the caption says what is missing. */
const StandInPicture = ({ standIn }: Pick<PendingIllustrationProps, "standIn">) => (
  <img src={standIn} alt={DECORATIVE_ALT} loading={LAZY_LOADING} className={STAND_IN_CLASS_NAME} />
);

/** A brush and "Ilustrasi menyusul". */
const PendingCaption = () => (
  <span className={CAPTION_CLASS_NAME}>
    <GiPaintBrush className={ICON_SIZES.sm} aria-hidden={IS_HIDDEN_FROM_READERS} /> {pendingIllustration}
  </span>
);

/** Stands in for a picture still being painted: the part's hero in grey, a brush, and "Ilustrasi menyusul". */
export function PendingIllustration({ standIn, className }: PendingIllustrationProps) {
  const frameClassName = joinClassNames(previewStyles.frame(), className);
  return (
    <PendingFrame className={frameClassName}>
      <StandInPicture standIn={standIn} />
      <PendingCaption />
    </PendingFrame>
  );
}

/**
 * Every picture slot of a topic. A preview topic's pictures are not painted yet, so it shows the stand-in frame and
 * never asks for a file that does not exist; any other picture is a plain `SiteImage`.
 */
export function TopicImage({ source, ...imageProps }: TopicImageProps) {
  const { className } = imageProps;
  const standIn = previewStandInOf(source);
  if (standIn) return <PendingIllustration standIn={standIn} className={className} />;
  return <SiteImage source={source} {...imageProps} />;
}
