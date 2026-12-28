import React from "react";
import { map } from "lodash-es";
import { NEW_TAB_LINK } from "@/components/ui/attributes";
import releaseNotesCopy from "@/data/copy/release-notes.json";
import { commitUrlOf, type ReleaseCommit } from "@/data/release-notes";
import { releaseNotes as releaseStyles } from "./release-notes.styles";

const { commitsHeading, commitsNote } = releaseNotesCopy.page;
const HEADING_ID = "jejak-commit";
const CLASS_NAMES = {
  section: releaseStyles.section(),
  heading: releaseStyles.heading(),
  note: releaseStyles.note(),
  commits: releaseStyles.commits(),
  commit: releaseStyles.commit(),
  hash: releaseStyles.commitHash(),
  link: releaseStyles.commitLink(),
} as const;

/** One commit: its short hash, then the subject it was committed with, both leading to the change on GitHub. */
const CommitLine = ({ hash, subject }: ReleaseCommit) => (
  <li className={CLASS_NAMES.commit}>
    <code className={CLASS_NAMES.hash}>{hash}</code>
    <a href={commitUrlOf(hash)} {...NEW_TAB_LINK} className={CLASS_NAMES.link}>
      {subject}
    </a>
  </li>
);

const commitLineOf = (commit: ReleaseCommit) => <CommitLine key={commit.hash} {...commit} />;

interface CommitSectionProps {
  readonly children: React.ReactNode;
}

const CommitSection = ({ children }: CommitSectionProps) => (
  <section aria-labelledby={HEADING_ID} className={CLASS_NAMES.section}>
    <h2 id={HEADING_ID} className={CLASS_NAMES.heading}>
      {commitsHeading}
    </h2>
    <p className={CLASS_NAMES.note}>{commitsNote}</p>
    {children}
  </section>
);

interface CommitLinesProps {
  readonly commits: readonly ReleaseCommit[];
}

const CommitLines = ({ commits }: CommitLinesProps) => {
  const lines = map(commits, commitLineOf);
  return <ol className={CLASS_NAMES.commits}>{lines}</ol>;
};

interface ReleaseCommitListProps {
  readonly commits: readonly ReleaseCommit[];
}

/** The commits a release was built from, each linked to its change, so every claim can be traced. */
export function ReleaseCommitList({ commits }: ReleaseCommitListProps) {
  return (
    <CommitSection>
      <CommitLines commits={commits} />
    </CommitSection>
  );
}
