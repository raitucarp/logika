/** A figure's colour made readable for words: half page ink, so it deepens in light mode and brightens in dark mode. */
export const wordInk = (color: string) => `color-mix(in srgb, ${color} 50%, var(--ink-primary))`;
