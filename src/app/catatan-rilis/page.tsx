import React from "react";
import type { Metadata } from "next";
import { head, map } from "lodash-es";
import { DocumentPage, type DocumentCopy } from "@/components/document/DocumentPage";
import { ReleaseFeedLink } from "@/components/release-notes/ReleaseFeedLink";
import releaseNotesCopy from "@/data/copy/release-notes.json";
import { RELEASES, RELEASE_FEED_PATH, releaseAnchorOf, releaseDateLabel, type Release } from "@/data/release-notes";
import { SITE_ROUTES } from "@/data/routes";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

const {
  metadata: { title, description },
  hero: { heading, lead, latestPrefix },
} = releaseNotesCopy;
const HEADING_SEPARATOR = " · ";
const FEED_MIME_TYPE = "application/rss+xml";

const pageMetadata = buildPageMetadata({ title, description, path: SITE_ROUTES.releaseNotes });
const feedAlternate = { [FEED_MIME_TYPE]: RELEASE_FEED_PATH };

export const metadata: Metadata = {
  ...pageMetadata,
  alternates: { ...pageMetadata.alternates, types: feedAlternate },
};

/** A release becomes one headed section of the page: its day, then what it brought. */
const sectionOfRelease = ({ date, title: releaseTitle, body, items, links }: Release) => ({
  id: releaseAnchorOf(date),
  heading: `${releaseDateLabel(date)}${HEADING_SEPARATOR}${releaseTitle}`,
  body,
  items,
  links,
});

const latestRelease = head(RELEASES);
const updated = latestRelease ? `${latestPrefix} ${releaseDateLabel(latestRelease.date)}` : undefined;
const releaseNotesPage: DocumentCopy = {
  hero: { heading, lead, updated },
  sections: map(RELEASES, sectionOfRelease),
};

export default function ReleaseNotesPage() {
  return (
    <DocumentPage copy={releaseNotesPage}>
      <ReleaseFeedLink />
    </DocumentPage>
  );
}
