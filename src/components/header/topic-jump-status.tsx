import React from "react";
import { match } from "ts-pattern";
import { PreviewBadge } from "@/components/preview/PreviewMarks";
import { pill } from "@/components/ui/recipes";
import navigationCopy from "@/data/copy/navigation.json";
import { joinClassNames } from "@/lib/class-names";
import { topicJump as topicJumpStyles } from "./TopicJumpDropdown.styles";
import type { StatusBadgeProps } from "./topic-jump-dropdown-types";

const { liveBadge, soonBadge } = navigationCopy.topicDropdown;
const LIVE_BADGE_CLASS_NAME = joinClassNames(pill({ tone: "secondary", size: "xs" }), "shrink-0 bg-secondary/16");
const IS_PREVIEW_ROW = true;

const whenPreview = () => <PreviewBadge isPreview={IS_PREVIEW_ROW} />;
const whenLive = () => <span className={LIVE_BADGE_CLASS_NAME}>{liveBadge}</span>;
const whenSoon = () => <span className={topicJumpStyles.soon()}>{soonBadge}</span>;

/** "Pratinjau" for a topic whose pictures are still coming, otherwise open or not yet. */
export const StatusBadge = ({ isLive, isPreview }: StatusBadgeProps) =>
  match({ isLive, isPreview })
    .with({ isLive: true, isPreview: true }, whenPreview)
    .with({ isLive: true }, whenLive)
    .otherwise(whenSoon);
