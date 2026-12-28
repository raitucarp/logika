import React from "react";
import type { Metadata } from "next";
import { head } from "lodash-es";
import { DocumentPage, type DocumentCopy } from "@/components/document/DocumentPage";
import { ReleaseFeedLink } from "@/components/release-notes/ReleaseFeedLink";
import { ReleaseIndex } from "@/components/release-notes/ReleaseIndex";
import releaseNotesCopy from "@/data/copy/release-notes.json";
import { RELEASES, releaseDateLabel } from "@/data/release-notes";
import { SITE_ROUTES } from "@/data/routes";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { RELEASE_FEED_ALTERNATE } from "@/lib/seo/release-seo";

const {
  metadata: { title, description },
  hero: { heading, lead, latestPrefix },
} = releaseNotesCopy;

const pageMetadata = buildPageMetadata({ title, description, path: SITE_ROUTES.releaseNotes });

export const metadata: Metadata = {
  ...pageMetadata,
  alternates: { ...pageMetadata.alternates, types: RELEASE_FEED_ALTERNATE },
};

const latestRelease = head(RELEASES);
const updated = latestRelease ? `${latestPrefix} ${releaseDateLabel(latestRelease.date)}` : undefined;
/** The opening only: each release is a short lead here and has its own page for the rest. */
const releaseNotesPage: DocumentCopy = {
  hero: { heading, lead, updated },
  sections: [],
};

export default function ReleaseNotesPage() {
  return (
    <DocumentPage copy={releaseNotesPage}>
      <ReleaseFeedLink />
      <ReleaseIndex />
    </DocumentPage>
  );
}
