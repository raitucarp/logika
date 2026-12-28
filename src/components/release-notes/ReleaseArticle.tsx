import React from "react";
import { isEmpty, map } from "lodash-es";
import { InlineText, MarkdownText } from "@/components/markdown/MarkdownText";
import { AppLink } from "@/components/ui/primitives";
import releaseNotesCopy from "@/data/copy/release-notes.json";
import { releaseDateLabel, type Release, type ReleaseLink } from "@/data/release-notes";
import { SITE_ROUTES } from "@/data/routes";
import { inlinePiecesOf } from "@/lib/markdown/markdown-blocks";
import { ReleaseCommitList } from "./ReleaseCommitList";
import { releaseNotes as releaseStyles } from "./release-notes.styles";

const { itemsHeading, linksHeading, backLabel } = releaseNotesCopy.page;
const ITEMS_HEADING_ID = "kemampuan-baru";
const LINKS_HEADING_ID = "coba-sendiri";
const CLASS_NAMES = {
  article: releaseStyles.article(),
  header: releaseStyles.header(),
  day: releaseStyles.day(),
  title: releaseStyles.title(),
  section: releaseStyles.section(),
  heading: releaseStyles.heading(),
  points: releaseStyles.points(),
  links: releaseStyles.links(),
  link: releaseStyles.link(),
} as const;

type ReleaseHeaderProps = Pick<Release, "date" | "title">;

/** The day first, then the image the release is remembered by. */
const ReleaseHeader = ({ date, title }: ReleaseHeaderProps) => (
  <header className={CLASS_NAMES.header}>
    <time dateTime={date} className={CLASS_NAMES.day}>
      {releaseDateLabel(date)}
    </time>
    <h1 className={CLASS_NAMES.title}>{title}</h1>
  </header>
);

interface HeadedSectionProps {
  readonly id: string;
  readonly heading: string;
  readonly children: React.ReactNode;
}

const HeadedSection = ({ id, heading, children }: HeadedSectionProps) => (
  <section aria-labelledby={id} className={CLASS_NAMES.section}>
    <h2 id={id} className={CLASS_NAMES.heading}>
      {heading}
    </h2>
    {children}
  </section>
);

const pointOf = (item: string) => (
  <li key={item}>
    <InlineText pieces={inlinePiecesOf(item)} />
  </li>
);

type ReleasePointsProps = Pick<Release, "items">;

/** What the reader can do now, one point each; a release with none leaves the section out. */
const ReleasePoints = ({ items }: ReleasePointsProps) => {
  if (isEmpty(items)) return null;
  const points = map(items, pointOf);
  return (
    <HeadedSection id={ITEMS_HEADING_ID} heading={itemsHeading}>
      <ul className={CLASS_NAMES.points}>{points}</ul>
    </HeadedSection>
  );
};

const pageLinkOf = ({ label, url }: ReleaseLink) => (
  <AppLink key={url} href={url} className={CLASS_NAMES.link}>
    {label}
  </AppLink>
);

type ReleaseLinksProps = Pick<Release, "links">;

/** The pages to open to see the release for oneself. */
const ReleaseLinks = ({ links }: ReleaseLinksProps) => {
  if (isEmpty(links)) return null;
  const pageLinks = map(links, pageLinkOf);
  return (
    <HeadedSection id={LINKS_HEADING_ID} heading={linksHeading}>
      <p className={CLASS_NAMES.links}>{pageLinks}</p>
    </HeadedSection>
  );
};

/** Back to every release, the newest first. */
const BackToReleases = () => (
  <AppLink href={SITE_ROUTES.releaseNotes} className={CLASS_NAMES.link}>
    {backLabel}
  </AppLink>
);

interface ArticleFrameProps {
  readonly children: React.ReactNode;
}

const ArticleFrame = ({ children }: ArticleFrameProps) => <article className={CLASS_NAMES.article}>{children}</article>;

interface ReleaseArticleProps {
  readonly release: Release;
}

/** One release in full: its day and title, what it brought, what the reader can do now, and its commits. */
export function ReleaseArticle({ release: { date, title, body, items, links, commits } }: ReleaseArticleProps) {
  return (
    <ArticleFrame>
      <ReleaseHeader date={date} title={title} />
      <MarkdownText source={body} />
      <ReleasePoints items={items} />
      <ReleaseLinks links={links} />
      <ReleaseCommitList commits={commits} />
      <BackToReleases />
    </ArticleFrame>
  );
}
