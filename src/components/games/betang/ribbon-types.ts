import type { Target } from "./state";

/**
 * What the board shows for the state: the head (title and lines), the
 * roll-call ribbon (turn numbers over the doors called) and the controls
 * (program row and pieces, or the answers to a question or a proposal).
 */
export type Tone =
  "main" | "plain" | "tile" | "slot" | "empty" | "start" | "chip" | "repeat" | "bad" | "wait" | "turn" | "tail";

export interface Item {
  readonly text: string;
  readonly tone: Tone;
  readonly pick?: Target;
  /** Width of the cell the item sits in (program slots are all as wide as the widest piece). */
  readonly cell?: number;
}

export interface Head {
  readonly title: string;
  readonly lines: string[];
}

export interface Ribbon {
  readonly turns: Item[];
  readonly chips: Item[];
  readonly tail: Item | null;
}

/** Controls in groups; each group is flowed into rows of its own. */
export interface Controls {
  readonly groups: { readonly items: Item[] }[];
}
