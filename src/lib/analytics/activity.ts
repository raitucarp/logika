import type { ThemeSettings } from "@/store/atoms";
import { familyOfPath, type ActivityFamily } from "./activity-family";
import { trackEvent, type EventParams } from "./track";

export type TrackActivity = (action: string, params?: EventParams) => void;

/** Reports one activity under its family: `play` on a song becomes `song_play` in the category `belajar_lagu`. */
export const trackInFamily = ({ prefix, category, place }: ActivityFamily, action: string, params: EventParams = {}) =>
  trackEvent(`${prefix}_${action}`, {
    event_category: category,
    ...place,
    ...params,
  });

const APPEARANCE_CATEGORY = "tampilan";
/** Reports a change of mode, palette, font or text size, wherever it was made. */
export const trackAppearance = (themeChange: Partial<ThemeSettings>) =>
  trackEvent("appearance_change", {
    event_category: APPEARANCE_CATEGORY,
    ...themeChange,
  });

/** Reports something done on the page that is open now. */
export const trackActivity: TrackActivity = (action, params) => {
  const { pathname } = window.location;
  trackInFamily(familyOfPath(pathname), action, params);
};
