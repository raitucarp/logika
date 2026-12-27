import upcomingChaptersData from "./catalog/upcoming-chapters.json";

/** A topic the glossary already names, whose pages are not published yet. */
export interface UpcomingSection {
  readonly slug: string;
  readonly title: string;
}

/**
 * A chapter still being written. The glossary shows the entries it introduces, and their topic lines say the topic
 * will be published instead of linking to a page that does not exist. Once the chapter goes live in `parts.json`, it
 * leaves this list.
 */
export interface UpcomingChapter {
  readonly partSlug: string;
  readonly slug: string;
  readonly title: string;
  readonly sections: readonly UpcomingSection[];
}

export const UPCOMING_CHAPTERS: readonly UpcomingChapter[] = upcomingChaptersData;
