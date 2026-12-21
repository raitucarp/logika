/** Measures reading: how far down the lesson someone gets, and how long the page is really in front of them. */
import { clamp, filter, forEach, includes, round } from "lodash-es";
import type { TrackActivity } from "./activity";

const MILESTONES = [25, 50, 75, 100];
const FULL_PERCENT = 100;
const MILLISECONDS_PER_SECOND = 1_000;
const SHORTEST_STAY_SECONDS = 1;

/** On the section under every lesson (marking it done, going on), where the reading itself has ended. */
export const READING_END = { "data-reading-end": "" } as const;

const readPercentNow = () => {
  const { top: mainTop = 0, bottom: mainBottom = 0 } = document.querySelector("main")?.getBoundingClientRect() ?? {};
  const { top: readingBottom = mainBottom } =
    document.querySelector("[data-reading-end]")?.getBoundingClientRect() ?? {};
  const readingHeight = readingBottom - mainTop;
  if (readingHeight <= 0) return 0;
  return clamp(round(((window.innerHeight - mainTop) / readingHeight) * FULL_PERCENT), 0, FULL_PERCENT);
};

/** Reports each quarter of the page once, and its end as an event of its own. */
export function watchScroll(track: TrackActivity) {
  const furthest = { current: 0 };
  const reportMilestone = (milestone: number) => track("scroll", { scroll_percent: milestone });
  const handleScroll = () => {
    const percent = readPercentNow();
    const isNewlyReached = (milestone: number) => milestone > furthest.current && milestone <= percent;
    const newMilestones = filter(MILESTONES, isNewlyReached);
    furthest.current = Math.max(furthest.current, percent);
    forEach(newMilestones, reportMilestone);
    if (includes(newMilestones, FULL_PERCENT)) track("read_to_end");
  };
  window.addEventListener("scroll", handleScroll, { passive: true });
  const stop = () => window.removeEventListener("scroll", handleScroll);
  const furthestPercent = () => furthest.current;
  return { stop, furthestPercent };
}

type ReportTimeSpent = (activeSeconds: number) => void;

const isPageVisible = () => document.visibilityState === "visible";
const visibleSince = () => (isPageVisible() ? performance.now() : null);

/**
 * Reports the time spent each time the page is hidden or left, counted since the last report, so the reports of
 * one visit add up to the whole of it.
 */
export function watchTimeSpent(report: ReportTimeSpent) {
  const visibleFrom = { current: visibleSince() };
  const flush = () => {
    const since = visibleFrom.current;
    visibleFrom.current = null;
    if (since === null) return;
    const activeSeconds = round((performance.now() - since) / MILLISECONDS_PER_SECOND);
    if (activeSeconds >= SHORTEST_STAY_SECONDS) report(activeSeconds);
  };
  const handleVisibility = () => {
    if (!isPageVisible()) return flush();
    visibleFrom.current = visibleSince();
  };
  document.addEventListener("visibilitychange", handleVisibility);
  const stop = () => {
    document.removeEventListener("visibilitychange", handleVisibility);
    flush();
  };
  return stop;
}
