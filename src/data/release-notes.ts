import { find, head, split } from "lodash-es";
import releaseNotesCopy from "@/data/copy/release-notes.json";
import { SITE_ROUTES } from "@/data/routes";

/** A page a release points the reader to. */
export interface ReleaseLink {
  readonly label: string;
  readonly url: string;
}

/** One commit a release was built from: its short hash and the subject line it was committed with. */
export interface ReleaseCommit {
  readonly hash: string;
  readonly subject: string;
}

/** One day's release: what came out, told to the reader, and the commits it was built from. */
export interface Release {
  /** The day it went live, as `YYYY-MM-DD`; it is also the address of the release's own page. */
  readonly date: string;
  /** A short image of the day, not a list of features. */
  readonly title: string;
  /** Markdown: short paragraphs and lists, the first paragraph a lead that can stand alone. */
  readonly body: string;
  /** What the reader can do now, one point each. */
  readonly items: readonly string[];
  readonly links: readonly ReleaseLink[];
  /** The main commits of that day, so each claim can be traced. */
  readonly commits: readonly ReleaseCommit[];
}

/** Every release, the newest first. */
export const RELEASES: readonly Release[] = releaseNotesCopy.releases;

const DATE_LOCALE = "id-ID";
const DATE_OPTIONS: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" };
const DATE_FORMAT = new Intl.DateTimeFormat(DATE_LOCALE, DATE_OPTIONS);
const MIDNIGHT_UTC = "T00:00:00Z";
const ANCHOR_PREFIX = "rilis-";
const FEED_FILE = "feed.xml";
const COMMIT_ADDRESS = "https://github.com/raitucarp/logika/commit/";
const BLOCK_SEPARATOR = /\n\s*\n/;

/** The start of the release day, read the same on every server and browser. */
export const releaseTimeOf = (date: string) => new Date(`${date}${MIDNIGHT_UTC}`);

/** The day as a reader says it, such as "24 Desember 2026". */
export const releaseDateLabel = (date: string) => DATE_FORMAT.format(releaseTimeOf(date));

/** The id of a release's entry on the list page, so older links straight to it still land. */
export const releaseAnchorOf = (date: string) => `${ANCHOR_PREFIX}${date}`;

/** The release's own page, such as /catatan-rilis/2026-12-27/. */
export const releasePathOf = (date: string) => `${SITE_ROUTES.releaseNotes}${date}/`;

/** The commit on GitHub, where its whole change can be read. */
export const commitUrlOf = (hash: string) => `${COMMIT_ADDRESS}${hash}`;

/** The release of a day, or nothing when no release went out that day. */
export const findRelease = (date: string) => find(RELEASES, { date });

/** The first paragraph of the body, which the list page and search results show on its own. */
export const releaseLeadOf = ({ body }: Release) => head(split(body, BLOCK_SEPARATOR)) ?? body;

/** Where the RSS feed of the release notes is served. */
export const RELEASE_FEED_PATH = `${SITE_ROUTES.releaseNotes}${FEED_FILE}`;
