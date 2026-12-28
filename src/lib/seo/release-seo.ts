/**
 * What a release's own page tells search engines: its title and lead, its trail back to the list of releases, and
 * the day it came out. The trail on screen is drawn from the same crumbs.
 */
import { replace, truncate } from "lodash-es";
import type { Metadata } from "next";
import releaseNotesCopy from "@/data/copy/release-notes.json";
import { RELEASE_FEED_PATH, releaseDateLabel, releaseLeadOf, releasePathOf, type Release } from "@/data/release-notes";
import { SITE_ROUTES } from "@/data/routes";
import { markdownPlainTextOf } from "@/lib/markdown/markdown-blocks";
import { PUBLISHER, breadcrumbJsonLinkedData, type Crumb } from "./json-linked-data";
import { buildPageMetadata } from "./page-metadata";
import { HOME_CRUMB, crumbOf, pageLinkOf } from "./route-seo-copy";
import { absoluteUrl } from "./urls";

const { heading: releaseNotesName } = releaseNotesCopy.hero;
const { metadataTitle } = releaseNotesCopy.page;
const TITLE_PLACEHOLDER = "{title}";
const DATE_PLACEHOLDER = "{date}";
const FEED_MIME_TYPE = "application/rss+xml";
const SCHEMA_CONTEXT = "https://schema.org";
const PAGE_LANGUAGE = "id";
/** Search engines show about this many characters of a description. */
const DESCRIPTION_LENGTH = { length: 158 } as const;

/** Every page of the release notes names their feed, so a feed reader finds it from any of them. */
export const RELEASE_FEED_ALTERNATE = { [FEED_MIME_TYPE]: RELEASE_FEED_PATH };

/** The lead paragraph as plain words, short enough for a search result. */
export const releaseDescriptionOf = (release: Release) =>
  truncate(markdownPlainTextOf(releaseLeadOf(release)), DESCRIPTION_LENGTH);

/** Home, the release notes, then this day. */
export const releaseCrumbs = ({ date }: Release): readonly Crumb[] => [
  HOME_CRUMB,
  pageLinkOf(releaseNotesName, SITE_ROUTES.releaseNotes),
  crumbOf(releaseDateLabel(date)),
];

/** The title names the day too, since several releases may share a theme. */
export function releaseMetadata(release: Release): Metadata {
  const { date, title: releaseTitle } = release;
  const title = replace(
    replace(metadataTitle, TITLE_PLACEHOLDER, releaseTitle),
    DATE_PLACEHOLDER,
    releaseDateLabel(date)
  );
  const description = releaseDescriptionOf(release);
  const path = releasePathOf(date);
  const pageMetadata = buildPageMetadata({ title, description, path, type: "article" });
  const alternates = { ...pageMetadata.alternates, types: RELEASE_FEED_ALTERNATE };
  return { ...pageMetadata, alternates };
}

const articleJsonLinkedData = (release: Release) => {
  const { date, title: headline } = release;
  const url = absoluteUrl(releasePathOf(date));
  const description = releaseDescriptionOf(release);
  return {
    "@context": SCHEMA_CONTEXT,
    "@type": "Article",
    headline,
    description,
    url,
    datePublished: date,
    inLanguage: PAGE_LANGUAGE,
    author: PUBLISHER,
    publisher: PUBLISHER,
  };
};

/** The trail and the article, as structured data. */
export const releaseJsonLinkedData = (release: Release) => [
  breadcrumbJsonLinkedData(releaseCrumbs(release)),
  articleJsonLinkedData(release),
];
