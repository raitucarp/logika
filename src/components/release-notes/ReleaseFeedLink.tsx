import React from "react";
import { PiRssSimpleBold } from "react-icons/pi";
import { ICON_SIZES, IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { text } from "@/components/ui/recipes";
import { documentPage as documentPageStyles } from "@/components/document/document.styles";
import releaseNotesCopy from "@/data/copy/release-notes.json";
import { RELEASE_FEED_PATH } from "@/data/release-notes";

const { linkLabel } = releaseNotesCopy.feed;

const CLASS_NAMES = {
  line: text({ size: "sm", className: "flex items-center gap-2" }),
  link: documentPageStyles.link(),
} as const;

interface FeedLineProps {
  readonly children: React.ReactNode;
}

/** The line that holds the feed link, under the page's opening. */
const FeedLine = ({ children }: FeedLineProps) => <p className={CLASS_NAMES.line}>{children}</p>;

/** The RSS mark beside the link; the link's own words say what it is. */
const FeedMark = () => <PiRssSimpleBold className={ICON_SIZES.md} aria-hidden={IS_HIDDEN_FROM_READERS} />;

/** The feed is a file for feed readers, not a page of the site, so it is a plain link. */
const FeedAnchor = () => (
  <a href={RELEASE_FEED_PATH} className={CLASS_NAMES.link}>
    {linkLabel}
  </a>
);

/** Lets a reader follow new releases in their feed reader. */
export function ReleaseFeedLink() {
  return (
    <FeedLine>
      <FeedMark />
      <FeedAnchor />
    </FeedLine>
  );
}
