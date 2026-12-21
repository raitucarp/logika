/** Attribute values shared by many components, so each has one name and one place to change. */

/** A button that acts on the page and never submits a form. */
export const BUTTON_TYPE = "button";

/** A link that leaves the site in its own tab. */
export const NEW_TAB_LINK = { target: "_blank", rel: "noreferrer" } as const;

/** Marks, lines and pictures that only decorate are skipped by screen readers. */
export const IS_HIDDEN_FROM_READERS = true;

/** A picture that only decorates has an empty text alternative, so screen readers pass over it. */
export const DECORATIVE_ALT = "";

/** Text meant for screen readers only. */
export const READERS_ONLY = "sr-only";

/** A region whose changes are read out once the reader pauses. */
export const POLITE_UPDATES = "polite";

/** Puts an element that is not a control in the keyboard's tab order. */
export const IN_TAB_ORDER = 0;

/** Reads its text out when it appears or changes, without stopping what is being read. */
export const STATUS_ROLE = "status";

/** A labelled cluster of related controls, such as the skills of one chapter. */
export const GROUP_ROLE = "group";

/** Controls laid over a map: pressing or dragging on them does not move the map beneath. */
export const KEEPS_MAP_STILL = { "data-map-ui": true } as const;

/** Pictures below the first screen load when the reader comes near them. */
export const LAZY_LOADING = "lazy";

/** Marks points, badges and progress: the stylesheet hides them when the visitor does not allow them to be kept. */
export const GAMIFIED = "gamified";

/** The square sizes icons come in. */
export const ICON_SIZES = {
  xs: "h-3 w-3",
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-5 w-5",
} as const;
