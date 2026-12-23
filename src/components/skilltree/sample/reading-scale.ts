/**
 * Words are written at one size on screen however far a drawing is shrunk to fit, so the layout keeps room for them
 * at the smallest scale a wide drawing is shown at. Below it the drawing stands in one column instead.
 */
export const READING_SCALE = 0.8;

/** The room, in the drawing's units, that words of a screen size take when the drawing is shrunk the most. */
export const roomForWords = (screenSize: number) => screenSize / READING_SCALE;
