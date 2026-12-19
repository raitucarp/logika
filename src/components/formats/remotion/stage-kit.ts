import type { CSSProperties } from "react";

/** A topic's words for its stage, keyed by the names its scenes look up. */
export type StageLabels = Readonly<Record<string, string>>;

/** What an act draws from: its own frame count, starting at 0, and the topic's stage labels. */
export interface ActProps {
  readonly frame: number;
  readonly t: StageLabels;
}

/** Every topic animation plays three acts of this many frames. */
export const FRAMES_PER_ACT = 110;

/** The act, 1 to 3, that a frame of the whole animation falls in. */
export const actNumberAt = (frame: number) => Math.min(3, Math.floor(frame / FRAMES_PER_ACT) + 1);

/** Lets a drawing fill the act area. */
export const FULL_SIZE: CSSProperties = { width: "100%", height: "100%" };
