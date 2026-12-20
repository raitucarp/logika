import type { TrackActivity } from "./activity";
import { watchControls } from "./watch-controls";
import { watchScroll, watchTimeSpent } from "./watch-reading";

/** Follows one visit to one page, from opening it to leaving it. */
export function watchActivity(track: TrackActivity) {
  track("open");
  const scroll = watchScroll(track);
  const controls = watchControls(track);
  const reportTimeSpent = (activeSeconds: number) =>
    track("time_spent", {
      active_seconds: activeSeconds,
      interaction_count: controls.interactionCount(),
      scroll_percent: scroll.furthestPercent(),
    });
  const stopTimer = watchTimeSpent(reportTimeSpent);
  const stopWatching = () => {
    stopTimer();
    controls.stop();
    scroll.stop();
  };
  return stopWatching;
}
