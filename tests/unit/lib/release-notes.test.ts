import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { flatMap, includes, map, reject, some, sortBy, uniq } from "lodash-es";
import { describe, expect, it } from "vitest";
import { OPENLOGIC_PARTS } from "@/data/catalog";
import type { PartNode } from "@/data/catalog/types";
import { RELEASES, releaseAnchorOf, releaseDateLabel, type Release, type ReleaseLink } from "@/data/release-notes";
import { buildReleaseFeed } from "@/lib/feed/release-feed";

/** The release notes tell the truth about their own history: dates in order, links that lead somewhere, real commits. */
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const SHORT_HASH_PATTERN = /^[0-9a-f]{8}$/;
const SITE_PATH_START = "/";
const SITE_PATH_END = "/";
const APP_FOLDER = path.join("src", "app");
const BARE_AMPERSAND = /&(?!amp;|lt;|gt;|quot;|#39;)/;

const readDate = ({ date }: Release) => date;
const readCommits = ({ commits }: Release) => commits;
const readLinks = ({ links }: Release) => links;
const readUrl = ({ url }: ReleaseLink) => url;
const readSlug = ({ slug }: PartNode) => slug;
const isSiteUrl = (url: string) => url.startsWith(SITE_PATH_START);
const isBadDay = (date: string) => !DAY_PATTERN.test(date) || Number.isNaN(Date.parse(date));
const isBadHash = (hash: string) => !SHORT_HASH_PATTERN.test(hash);
const isEmptyRelease = ({ title, body }: Release) => title.length === 0 || body.length === 0;
const firstSegmentOf = (url: string) => url.split(SITE_PATH_START)[1];
const PART_SLUGS = map(OPENLOGIC_PARTS, readSlug);
const isKnownPage = (url: string) => {
  const segment = firstSegmentOf(url);
  return existsSync(path.join(APP_FOLDER, segment)) || includes(PART_SLUGS, segment);
};
const isUnknownSiteUrl = (url: string) => !url.endsWith(SITE_PATH_END) || !isKnownPage(url);

const DATES = map(RELEASES, readDate);
const COMMITS = flatMap(RELEASES, readCommits);
const SITE_URLS = map(flatMap(RELEASES, readLinks), readUrl).filter(isSiteUrl);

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
/** One `git show` for every commit: each line is the full hash and its day. */
const readCommitDays = () => runGit(["show", "-s", "--format=%H %ad", "--date=short", ...COMMITS]).split("\n");
const isCommitOfAnotherDay =
  (commitDays: readonly string[]) =>
  ({ date, commits }: Release) => {
    const isMadeOnAnotherDay = (hash: string) => {
      const isLineOfHash = (line: string) => line.startsWith(hash);
      const line = commitDays.find(isLineOfHash) ?? "";
      return !line.endsWith(date);
    };
    return some(commits, isMadeOnAnotherDay);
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

  it("names each commit by a unique short hash", () => {
    expect(COMMITS.filter(isBadHash)).toEqual([]);
    expect(uniq(COMMITS)).toHaveLength(COMMITS.length);
  });

  it("links only to pages the site has", () => {
    expect(SITE_URLS.filter(isUnknownSiteUrl)).toEqual([]);
  });

  it.skipIf(!hasFullHistory)("names commits made on the day of their release", () => {
    expect(RELEASES.filter(isCommitOfAnotherDay(readCommitDays()))).toEqual([]);
  });

  it("writes the day as a reader says it", () => {
    expect(releaseDateLabel("2026-12-24")).toBe("24 Desember 2026");
    expect(releaseAnchorOf("2026-12-24")).toBe("rilis-2026-12-24");
  });

  it("feeds every release, escaped, to feed readers", () => {
    const feed = buildReleaseFeed();
    expect(feed.split("<item>")).toHaveLength(RELEASES.length + 1);
    expect(feed).not.toMatch(BARE_AMPERSAND);
    expect(feed).toContain(`#${releaseAnchorOf(DATES[0])}`);
  });
});
