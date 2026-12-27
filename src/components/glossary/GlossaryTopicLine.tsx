import React from "react";
import { match, P } from "ts-pattern";
import { AppLink } from "@/components/ui/primitives";
import pagesCopy from "@/data/copy/pages.json";
import { glossaryTopic as topicStyles } from "./Glossary.styles";
import type { GlossaryTopic } from "./glossaryData";

const { topicPrefix, chapterWord, topicUpcoming, topicUpcomingNote, topicOpenHint } = pagesCopy.kamus;
const TOOLTIP_ROLE = "tooltip";
const LINK_ROLE = "link";
const IS_UNAVAILABLE = true;
const IN_TAB_ORDER = 0;

interface UpcomingTopicNameProps {
  readonly title: string;
  readonly previewId: string;
}

interface PublishedTopicLinkProps extends UpcomingTopicNameProps {
  readonly href: string;
}

/** The topic title, linking to its page; the preview describes where the link leads. */
const PublishedTopicLink = ({ title, href, previewId }: PublishedTopicLinkProps) => (
  <AppLink href={href} aria-describedby={previewId} className={topicStyles.link()}>
    {title}
  </AppLink>
);

/** The title of a topic not published yet: it looks like a link but leads nowhere, and focus still opens its preview. */
const UpcomingTopicName = ({ title, previewId }: UpcomingTopicNameProps) => (
  <span
    role={LINK_ROLE}
    tabIndex={IN_TAB_ORDER}
    aria-disabled={IS_UNAVAILABLE}
    aria-describedby={previewId}
    className={topicStyles.pending()}
  >
    {title}
  </span>
);

interface PublishedPreviewDetailProps {
  readonly summary?: string;
}

/** What a published topic covers, and that a click opens it. */
const PublishedPreviewDetail = ({ summary }: PublishedPreviewDetailProps) => (
  <>
    <span className={topicStyles.summary()}>{summary}</span>
    <span className={topicStyles.hint()}>{topicOpenHint}</span>
  </>
);

/** Only the promise that the topic is coming. */
const UpcomingPreviewDetail = () => (
  <>
    <span className={topicStyles.badge()}>{topicUpcoming}</span>
    <span className={topicStyles.hint()}>{topicUpcomingNote}</span>
  </>
);

interface TopicPreviewProps {
  readonly id: string;
  readonly chapterName: string;
  readonly title: string;
  readonly children: React.ReactNode;
}

/** The card that rises above the topic line while the pointer or the focus is on the topic. */
const TopicPreview = ({ id, chapterName, title, children }: TopicPreviewProps) => (
  <span id={id} role={TOOLTIP_ROLE} className={topicStyles.preview()}>
    <span className={topicStyles.chapter()}>{chapterName}</span>
    <span className={topicStyles.title()}>{title}</span>
    {children}
  </span>
);

interface FrameProps {
  readonly children: React.ReactNode;
}

const TopicLineFrame = ({ children }: FrameProps) => <p className={topicStyles.line()}>{children}</p>;

interface GlossaryTopicLineProps {
  readonly entryId: string;
  readonly topic: GlossaryTopic;
}

/** "Explained in" and the topic, with a preview of it on hover or focus; a topic not published yet cannot be opened. */
export function GlossaryTopicLine({ entryId, topic }: GlossaryTopicLineProps) {
  const { title, chapterTitle, href, summary } = topic;
  const previewId = `topik-${entryId}`;
  const chapterName = `${chapterWord} ${chapterTitle}`;
  const linkToTopic = (topicHref: string) => (
    <PublishedTopicLink title={title} href={topicHref} previewId={previewId} />
  );
  const nameUpcomingTopic = () => <UpcomingTopicName title={title} previewId={previewId} />;
  const describePublishedTopic = () => <PublishedPreviewDetail summary={summary} />;
  const describeUpcomingTopic = () => <UpcomingPreviewDetail />;
  const topicTarget = match(href).with(P.string, linkToTopic).otherwise(nameUpcomingTopic);
  const previewDetail = match(href).with(P.string, describePublishedTopic).otherwise(describeUpcomingTopic);
  return (
    <TopicLineFrame>
      {topicPrefix} {topicTarget}
      <TopicPreview id={previewId} chapterName={chapterName} title={title}>
        {previewDetail}
      </TopicPreview>
    </TopicLineFrame>
  );
}
