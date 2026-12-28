import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { filter, map } from "lodash-es";
import { describe, expect, it } from "vitest";
import { generateStaticParams } from "@/app/catatan-rilis/[date]/page";
import ReleaseNotesPage from "@/app/catatan-rilis/page";
import { ReleaseArticle } from "@/components/release-notes/ReleaseArticle";
import { RELEASES, findRelease, releasePathOf, type Release } from "@/data/release-notes";
import { releaseCrumbs, releaseMetadata } from "@/lib/seo/release-seo";

/** Each release has a page of its own, drawn as real paragraphs and lists, with its commits listed. */
const PARAGRAPH_TAG = /<p[ >]/g;
const LIST_ITEM_TAG = /<li[ >]/g;
const MARKDOWN_SIGNS = /\*\*|`|^- |\]\(/m;
/** A body this long is never one block: it is split into paragraphs or a list. */
const LONG_BODY = 200;

const readDate = ({ date }: Release) => date;
const articleOf = (release: Release) => renderToStaticMarkup(<ReleaseArticle release={release} />);
const countOf = (html: string, pattern: RegExp) => html.match(pattern)?.length ?? 0;
const isLongBody = ({ body }: Release) => body.length > LONG_BODY;
const hrefOfRelease = ({ date }: Release) => `href="${releasePathOf(date)}"`;
const withoutPointsOrCommits = (release: Release): Release => ({ ...release, items: [], commits: [] });

describe("a release's own page", () => {
  it("exists for every release day and for no other", () => {
    expect(map(generateStaticParams(), readDate)).toEqual(map(RELEASES, readDate));
    expect(findRelease("2026-12-11")).toBeUndefined();
  });

  it.each(RELEASES)("draws the release of $date as HTML, without a Markdown sign left", (release) => {
    const html = articleOf(release);
    const text = html.replace(/<[^>]+>/g, "");
    expect(text).not.toMatch(MARKDOWN_SIGNS);
    expect(html).toContain(`<h1 class=`);
    expect(countOf(html, PARAGRAPH_TAG)).toBeGreaterThan(0);
  });

  it.each(filter(RELEASES, isLongBody))("breaks the long body of $date into several blocks", (release) => {
    const html = articleOf(withoutPointsOrCommits(release));
    expect(countOf(html, PARAGRAPH_TAG) + countOf(html, LIST_ITEM_TAG)).toBeGreaterThan(2);
  });

  it("lists every commit with its subject, linked to the change on GitHub", () => {
    const [release] = RELEASES;
    const html = articleOf(release);
    const [{ hash, subject }] = release.commits;
    expect(html).toContain(`href="https://github.com/raitucarp/logika/commit/${hash}"`);
    expect(html).toContain(subject.replace(/'/g, "&#x27;"));
    expect(countOf(html, LIST_ITEM_TAG)).toBeGreaterThanOrEqual(release.commits.length + release.items.length);
  });

  it("names itself to search engines by its title, day and own address", () => {
    const [release] = RELEASES;
    const metadata = releaseMetadata(release);
    expect(metadata.title).toContain(release.title);
    expect(metadata.alternates?.canonical).toBe(releasePathOf(release.date));
    expect(String(metadata.description).length).toBeLessThanOrEqual(158);
    expect(map(releaseCrumbs(release), "name")).toHaveLength(3);
  });

  it("is linked from the list of releases", () => {
    const html = renderToStaticMarkup(<ReleaseNotesPage />);
    const isMissing = (href: string) => !html.includes(href);
    expect(filter(map(RELEASES, hrefOfRelease), isMissing)).toEqual([]);
  });
});
