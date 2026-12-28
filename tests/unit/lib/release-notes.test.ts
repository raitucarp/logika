import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { filter, flatMap, includes, map, reject, some, sortBy, uniq, words } from "lodash-es";
import { describe, expect, it } from "vitest";
import { OPENLOGIC_PARTS } from "@/data/catalog";
import type { PartNode } from "@/data/catalog/types";
import {
  RELEASES,
  releaseAnchorOf,
  releaseDateLabel,
  releasePathOf,
  type Release,
  type ReleaseCommit,
  type ReleaseLink,
} from "@/data/release-notes";
import { buildReleaseFeed } from "@/lib/feed/release-feed";
import { markdownBlocksOf, type InlinePiece, type LinkPiece, type MarkdownBlock } from "@/lib/markdown/markdown-blocks";

/** The release notes tell the truth about their own history: dates in order, links that lead somewhere, real commits. */
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const SHORT_HASH_LENGTH = 8;
const SHORT_HASH_PATTERN = /^[0-9a-f]{8}$/;
const SITE_PATH_START = "/";
const SITE_PATH_END = "/";
const APP_FOLDER = path.join("src", "app");
const BARE_AMPERSAND = /&(?!amp;|lt;|gt;|quot;|#39;)/;
/** A title is an image of the day, not a list of what came out. */
const MAXIMUM_TITLE_WORDS = 8;

const readDate = ({ date }: Release) => date;
const readCommits = ({ commits }: Release) => commits;
const readHash = ({ hash }: ReleaseCommit) => hash;
const readBody = ({ body }: Release) => body;
const readLinks = ({ links }: Release) => links;
const readUrl = ({ url }: ReleaseLink) => url;
const readSlug = ({ slug }: PartNode) => slug;
const isSiteUrl = (url: string) => url.startsWith(SITE_PATH_START);
const isBadDay = (date: string) => !DAY_PATTERN.test(date) || Number.isNaN(Date.parse(date));
const isBadHash = (hash: string) => !SHORT_HASH_PATTERN.test(hash);
const isEmptyRelease = ({ title, body }: Release) => title.length === 0 || body.length === 0;
const isLongTitle = ({ title }: Release) => words(title).length > MAXIMUM_TITLE_WORDS;
const isUntraceableCommit = ({ hash, subject }: ReleaseCommit) => isBadHash(hash) || subject.length === 0;
const isLinkPiece = (piece: InlinePiece): piece is LinkPiece => piece.kind === "link";
const readPieceUrl = ({ url }: LinkPiece) => url;
const piecesOfBlock = (block: MarkdownBlock) => (block.kind === "list" ? flatMap(block.items) : block.pieces);
const bodyUrlsOf = (body: string) => {
  const links = filter(flatMap(markdownBlocksOf(body), piecesOfBlock), isLinkPiece);
  return map(links, readPieceUrl);
};
const firstSegmentOf = (url: string) => url.split(SITE_PATH_START)[1];
const PART_SLUGS = map(OPENLOGIC_PARTS, readSlug);
const isKnownPage = (url: string) => {
  const segment = firstSegmentOf(url);
  return existsSync(path.join(APP_FOLDER, segment)) || includes(PART_SLUGS, segment);
};
const isUnknownSiteUrl = (url: string) => !url.endsWith(SITE_PATH_END) || !isKnownPage(url);

const DATES = map(RELEASES, readDate);
const COMMITS = flatMap(RELEASES, readCommits);
const HASHES = map(COMMITS, readHash);
const BODY_URLS = flatMap(map(RELEASES, readBody), bodyUrlsOf);
const SITE_URLS = [...map(flatMap(RELEASES, readLinks), readUrl), ...BODY_URLS].filter(isSiteUrl);

const runGit = (gitArguments: readonly string[]) => execFileSync("git", gitArguments, { encoding: "utf8" }).trim();
const readHistoryDepth = () => {
  try {
    return runGit(["rev-parse", "--is-shallow-repository"]);
  } catch {
    return "unknown";
  }
};
/** CI checks out one commit only, so the commits can be traced on a full clone alone. */
const hasFullHistory = readHistoryDepth() === "false";
/** One `git show` for every commit: each line is the full hash, its day and its subject. */
const readCommitDays = () => runGit(["show", "-s", "--format=%H %ad", "--date=short", ...HASHES]).split("\n");
const FULL_HASH_LENGTH = 40;
/** A line of `git show` with its full hash cut to the short hash the notes use. */
const shortLineOf = (line: string) => `${line.slice(0, SHORT_HASH_LENGTH)}${line.slice(FULL_HASH_LENGTH)}`;
const readCommitSubjects = () => map(runGit(["show", "-s", "--format=%H %s", ...HASHES]).split("\n"), shortLineOf);
const lineOfCommit = ({ hash, subject }: ReleaseCommit) => `${hash} ${subject}`;
const isCommitOfAnotherDay =
  (commitDays: readonly string[]) =>
  ({ date, commits }: Release) => {
    const isMadeOnAnotherDay = (hash: string) => {
      const isLineOfHash = (line: string) => line.startsWith(hash);
      const line = commitDays.find(isLineOfHash) ?? "";
      return !line.endsWith(date);
    };
    return some(map(commits, readHash), isMadeOnAnotherDay);
  };

describe("release notes", () => {
  it("lists each release day once, the newest first", () => {
    expect(DATES.filter(isBadDay)).toEqual([]);
    expect(uniq(DATES)).toHaveLength(DATES.length);
    expect(DATES).toEqual(sortBy(DATES).reverse());
  });

  it("says what each release brought", () => {
    expect(reject(RELEASES, isEmptyRelease)).toHaveLength(RELEASES.length);
  });

  it("names each release in a short image of at most eight words", () => {
    expect(map(filter(RELEASES, isLongTitle), readDate)).toEqual([]);
  });

  it("names each commit by a unique short hash and the subject it was committed with", () => {
    expect(COMMITS.filter(isUntraceableCommit)).toEqual([]);
    expect(uniq(HASHES)).toHaveLength(HASHES.length);
  });

  it("links only to pages the site has", () => {
    expect(SITE_URLS.filter(isUnknownSiteUrl)).toEqual([]);
  });

  it.skipIf(!hasFullHistory)("names commits made on the day of their release", () => {
    expect(RELEASES.filter(isCommitOfAnotherDay(readCommitDays()))).toEqual([]);
  });

  it.skipIf(!hasFullHistory)("quotes each commit's subject as git has it", () => {
    expect(map(COMMITS, lineOfCommit)).toEqual(readCommitSubjects());
  });

  it("writes the day as a reader says it", () => {
    expect(releaseDateLabel("2026-12-24")).toBe("24 Desember 2026");
    expect(releaseAnchorOf("2026-12-24")).toBe("rilis-2026-12-24");
    expect(releasePathOf("2026-12-24")).toBe("/catatan-rilis/2026-12-24/");
  });

  it("feeds every release, escaped, to feed readers", () => {
    const feed = buildReleaseFeed();
    expect(feed.split("<item>")).toHaveLength(RELEASES.length + 1);
    expect(feed).not.toMatch(BARE_AMPERSAND);
    expect(feed).toContain(`<link>https://logika.raitucarp.name${releasePathOf(DATES[0])}</link>`);
    expect(feed).toContain("&lt;p&gt;");
    expect(feed).toContain("&lt;li&gt;");
    expect(feed).not.toContain("**");
  });
});
