import React from "react";
import { map } from "lodash-es";
import { MarkdownText } from "@/components/markdown/MarkdownText";
import { AppLink } from "@/components/ui/primitives";
import releaseNotesCopy from "@/data/copy/release-notes.json";
import {
  RELEASES,
  releaseAnchorOf,
  releaseDateLabel,
  releaseLeadOf,
  releasePathOf,
  type Release,
} from "@/data/release-notes";
import { releaseNotes as releaseStyles } from "./release-notes.styles";

const { readMoreLabel } = releaseNotesCopy.page;
const CLASS_NAMES = {
  entries: releaseStyles.entries(),
  entry: releaseStyles.section(),
  day: releaseStyles.day(),
  title: releaseStyles.entryTitle(),
  link: releaseStyles.link(),
} as const;

interface EntryTitleProps {
  readonly path: string;
  readonly title: string;
}

/** The title leads to the release's own page. */
const EntryTitle = ({ path, title }: EntryTitleProps) => (
  <h2 className={CLASS_NAMES.title}>
    <AppLink href={path}>{title}</AppLink>
  </h2>
);

interface EntryFrameProps {
  readonly date: string;
  readonly children: React.ReactNode;
}

/** Each entry keeps its old anchor, so links made before the releases had pages still land on it. */
const EntryFrame = ({ date, children }: EntryFrameProps) => (
  <section id={releaseAnchorOf(date)} className={CLASS_NAMES.entry}>
    <time dateTime={date} className={CLASS_NAMES.day}>
      {releaseDateLabel(date)}
    </time>
    {children}
  </section>
);

interface ReadMoreProps {
  readonly path: string;
}

const ReadMore = ({ path }: ReadMoreProps) => (
  <AppLink href={path} className={CLASS_NAMES.link}>
    {readMoreLabel}
  </AppLink>
);

/** One release on the list: its day, its title, the lead paragraph, and the way to the rest. */
const ReleaseEntry = (release: Release) => {
  const { date, title } = release;
  const path = releasePathOf(date);
  const lead = releaseLeadOf(release);
  return (
    <EntryFrame date={date}>
      <EntryTitle path={path} title={title} />
      <MarkdownText source={lead} />
      <ReadMore path={path} />
    </EntryFrame>
  );
};

const entryOf = (release: Release) => <ReleaseEntry key={release.date} {...release} />;

interface EntryListProps {
  readonly children: React.ReactNode;
}

const EntryList = ({ children }: EntryListProps) => <div className={CLASS_NAMES.entries}>{children}</div>;

/** Every release, the newest first, each a short lead that opens onto its own page. */
export function ReleaseIndex() {
  const entries = map(RELEASES, entryOf);
  return <EntryList>{entries}</EntryList>;
}
