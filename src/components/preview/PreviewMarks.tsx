import React from "react";
import { GiPaintBrush } from "react-icons/gi";
import { ICON_SIZES, IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import previewCopy from "@/data/copy/preview.json";
import type { SectionNode } from "@/data/catalog";
import { isSectionPreview } from "@/data/section-preview";
import { previewStyles } from "./preview.styles";
import { PreviewWelcome } from "./PreviewWelcome";

const { badge, badgeTitle, notice } = previewCopy;
const BADGE_CLASS_NAME = previewStyles.badge();
const NOTICE_CLASS_NAME = previewStyles.notice();
const NOTICE_HOLDER_CLASS_NAME = previewStyles.noticeHolder();
const NOTICE_ICON_CLASS_NAME = ICON_SIZES.md;

interface PreviewBadgeProps {
  readonly isPreview: boolean;
}

/** The word "Pratinjau". */
const BadgeLabel = () => (
  <span className={BADGE_CLASS_NAME} title={badgeTitle}>
    {badge}
  </span>
);

/** The small "Pratinjau" mark beside a topic or chapter whose pictures are still being painted; nothing otherwise. */
export function PreviewBadge({ isPreview }: PreviewBadgeProps) {
  if (!isPreview) return null;
  return <BadgeLabel />;
}

/** The strip: a brush and "Teks sudah lengkap; ilustrasi sedang dilukis." */
const NoticeStrip = () => (
  <div className={NOTICE_HOLDER_CLASS_NAME}>
    <p className={NOTICE_CLASS_NAME}>
      <GiPaintBrush className={NOTICE_ICON_CLASS_NAME} aria-hidden={IS_HIDDEN_FROM_READERS} />
      {notice}
    </p>
  </div>
);

interface TopicPreviewMarksProps {
  readonly section: SectionNode;
}

/**
 * The top of every page of a preview topic: a thin strip saying the text is complete, and the dialog that greets the
 * reader once per part. Nothing for a topic whose pictures are all in place.
 */
export function TopicPreviewMarks({ section }: TopicPreviewMarksProps) {
  if (!isSectionPreview(section)) return null;
  const { partSlug } = section;
  return (
    <>
      <NoticeStrip />
      <PreviewWelcome partSlug={partSlug} />
    </>
  );
}
