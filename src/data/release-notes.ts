import releaseNotesCopy from "@/data/copy/release-notes.json";
import { SITE_ROUTES } from "@/data/routes";

/** A page a release points the reader to. */
export interface ReleaseLink {
  readonly label: string;
  readonly url: string;
}

/** One day's release: what came out, told to the reader, and the commits it was built from. */
export interface Release {
  /** The day it went live, as `YYYY-MM-DD`. */
  readonly date: string;
  readonly title: string;
  readonly body: string;
  /** What the reader can do now, one point each. */
  readonly items: readonly string[];
  readonly links: readonly ReleaseLink[];
  /** Short hashes of the main commits of that day, so each claim can be traced. */
  readonly commits: readonly string[];
}

/** Every release, the newest first. */
export const RELEASES: readonly Release[] = releaseNotesCopy.releases;

const DATE_LOCALE = "id-ID";
const DATE_OPTIONS: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" };
const DATE_FORMAT = new Intl.DateTimeFormat(DATE_LOCALE, DATE_OPTIONS);
const MIDNIGHT_UTC = "T00:00:00Z";
const ANCHOR_PREFIX = "rilis-";
const FEED_FILE = "feed.xml";

/** The start of the release day, read the same on every server and browser. */
export const releaseTimeOf = (date: string) => new Date(`${date}${MIDNIGHT_UTC}`);

/** The day as a reader says it, such as "24 Desember 2026". */
export const releaseDateLabel = (date: string) => DATE_FORMAT.format(releaseTimeOf(date));

/** The id of a release's section on the page, for links straight to it. */
export const releaseAnchorOf = (date: string) => `${ANCHOR_PREFIX}${date}`;

/** Where the RSS feed of the release notes is served. */
export const RELEASE_FEED_PATH = `${SITE_ROUTES.releaseNotes}${FEED_FILE}`;
