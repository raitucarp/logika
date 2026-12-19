/** Attribute values shared by many components, so each has one name and one place to change. */

/** A button that acts on the page and never submits a form. */
export const BUTTON_TYPE = "button";

/** A link that leaves the site in its own tab. */
export const NEW_TAB_LINK = { target: "_blank", rel: "noreferrer" } as const;

/** Marks, lines and pictures that only decorate are skipped by screen readers. */
export const IS_HIDDEN_FROM_READERS = true;

/** Pictures below the first screen load when the reader comes near them. */
export const LAZY_LOADING = "lazy";

/** The square sizes icons come in. */
export const ICON_SIZES = {
  xs: "h-3 w-3",
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-5 w-5",
} as const;
