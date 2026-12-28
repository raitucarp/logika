import { escape, head, join, map } from "lodash-es";
import siteCopy from "@/data/copy/site.json";
import releaseNotesCopy from "@/data/copy/release-notes.json";
import { RELEASES, RELEASE_FEED_PATH, releasePathOf, releaseTimeOf, type Release } from "@/data/release-notes";
import { SITE_ROUTES } from "@/data/routes";
import { markdownHtmlOf, markdownListHtmlOf } from "@/lib/markdown/markdown-html";

const { baseUrl } = siteCopy;
const { title, description } = releaseNotesCopy.feed;
const FEED_LANGUAGE = "id";
const FEED_CONTENT_TYPE = "application/rss+xml; charset=utf-8";
const PAGE_URL = `${baseUrl}${SITE_ROUTES.releaseNotes}`;
const FEED_URL = `${baseUrl}${RELEASE_FEED_PATH}`;
const XML_DECLARATION = '<?xml version="1.0" encoding="UTF-8"?>';
const FEED_OPENING = '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">';
const LINE_BREAK = "\n";

const timeStampOf = (date: string) => releaseTimeOf(date).toUTCString();

/** Feed readers draw HTML, so the release reads as on its page: its paragraphs and lists, then its points. */
const contentOf = ({ body, items }: Release) => `${markdownHtmlOf(body)}${markdownListHtmlOf(items)}`;

const itemOf = (release: Release) => {
  const { date, title: releaseTitle } = release;
  const link = `${baseUrl}${releasePathOf(date)}`;
  return join(
    [
      "<item>",
      `<title>${escape(releaseTitle)}</title>`,
      `<link>${link}</link>`,
      `<guid isPermaLink="true">${link}</guid>`,
      `<pubDate>${timeStampOf(date)}</pubDate>`,
      `<description>${escape(contentOf(release))}</description>`,
      "</item>",
    ],
    ""
  );
};

const latestRelease = head(RELEASES);
const lastBuildDate = latestRelease ? timeStampOf(latestRelease.date) : "";

/** The RSS 2.0 document of every release, the newest first. */
export const buildReleaseFeed = () =>
  join(
    [
      XML_DECLARATION,
      FEED_OPENING,
      "<channel>",
      `<title>${escape(title)}</title>`,
      `<link>${PAGE_URL}</link>`,
      `<description>${escape(description)}</description>`,
      `<language>${FEED_LANGUAGE}</language>`,
      `<lastBuildDate>${lastBuildDate}</lastBuildDate>`,
      `<atom:link href="${FEED_URL}" rel="self" type="application/rss+xml"/>`,
      ...map(RELEASES, itemOf),
      "</channel>",
      "</rss>",
    ],
    LINE_BREAK
  );

/** The feed as a response, served as a file at build time. */
export const releaseFeedResponse = () => {
  const headers = { "Content-Type": FEED_CONTENT_TYPE };
  return new Response(buildReleaseFeed(), { headers });
};
