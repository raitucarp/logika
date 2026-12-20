import type { CSSProperties } from "react";

/** A topic's words for its stage, keyed by the names its scenes look up. */
export type StageLabels = Readonly<Record<string, string>>;

/** What an act draws from: its own frame count, starting at 0, and the topic's stage labels. */
export interface ActionProps {
  readonly frame: number;
  readonly labels: StageLabels;
}

/** Every topic animation plays three acts of this many frames. */
export const FRAMES_PER_ACTION = 110;

/** The act, 1 to 3, that a frame of the whole animation falls in. */
export const actionNumberAt = (frame: number) => Math.min(3, Math.floor(frame / FRAMES_PER_ACTION) + 1);

/** Lets a drawing fill the act area. */
export const FULL_SIZE: CSSProperties = { width: "100%", height: "100%" };

/** Puts the site's dark theme on a part of the stage: the stage stays dark whatever theme the reader picked. */
export const DARK_STAGE = "dark";

/** The inks most stages draw with. */
export const STAGE_INK = { coral: "#F06449", teal: "#49B6C6", gold: "#EBC163", cream: "#F6F0E4" } as const;

const GOLD_TAG = { tagColor: STAGE_INK.gold, tagBorder: "rgba(235,193,99,0.3)" } as const;

/** Colour sets for the stage header, named after the colour of the badge. */
export const HEADER_TONES = {
  coral: { badgeColor: STAGE_INK.coral, ...GOLD_TAG },
  teal: { badgeColor: STAGE_INK.teal, ...GOLD_TAG },
  gold: { badgeColor: STAGE_INK.gold, tagColor: STAGE_INK.teal, tagBorder: "rgba(73,182,198,0.3)" },
} as const;
