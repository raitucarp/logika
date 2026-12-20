/** Wording + data for the bespoke labs of the "teorema-cantor" topic (quest "Daftar Undangan Palang Pintu"). */

import type { CountBenchConfiguration } from "./cantor-lab-bench";
import type { CountLaneConfiguration } from "./cantor-lab-lane";

export type {
  CountArrow,
  CountBenchConfiguration,
  CountCompareConfiguration,
  CountKeeper,
  CountMember,
  CountPairPreset,
  CountTrapConfiguration,
  CountTrapExample,
} from "./cantor-lab-bench";
export type { CountLaneConfiguration } from "./cantor-lab-lane";

/** A house of the kampung near Setu Babakan: one member x of the set A. */
export interface CountHouse {
  id: string;
  /** Short mark used in the table, the math and on the 3D tags (at most 3 characters), e.g. "1". */
  short: string;
  /** Everyday name, e.g. "rumah Babe Sanip". */
  name: string;
}

/** The guest list of one house: g(house) = the houses it invites (maybe none, maybe itself). */
export interface CountList {
  house: string;
  invites: string[];
}

/** A ready-made way of filling in every house's guest list. */
export interface CountListPreset {
  id: string;
  /** Chip label (may hold inline `$…$`). */
  label: string;
  lists: CountList[];
}

/** Notation and names shared by every lab of the topic. */
export interface CountNames {
  /** The houses of the kampung, in lane order (the labs use the first 3 … 6). */
  houses: CountHouse[];
  /** KaTeX (display) of the map of the proof, e.g. `g \\colon A \\to \\wp(A)`. */
  mapTex: string;
  /** KaTeX (display) of the list nobody holds, e.g. `\\overline{A} = \\{x \\in A \\mid x \\notin g(x)\\}`. */
  barTex: string;
  /** Inline name of the list nobody holds, e.g. `$\\overline{A}$`. */
  barName: string;
  /** Slot `{{x}}`: inline name of the list of house x, e.g. `$g({{x}})$`. */
  listName: string;
  /** Slots `{{x}}`, `{{list}}` (TeX): the list of house x written out, e.g. `$g({{x}}) = {{list}}$`. */
  listLine: string;
  /** Word put before a house's short mark in running text, e.g. "rumah". */
  houseWord: string;
}

/** Lab 1 · Mpok Romlah's table of guest lists: every row a house's list, the diagonal read and flipped into the list nobody holds. */
export interface CountTableConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  /** How many houses the kampung may have, e.g. [3, 4, 5, 6]. */
  sizes: number[];
  /** Slot `{{n}}`: label of a size chip. */
  sizeLabel: string;
  presetsLabel: string;
  presets: CountListPreset[];
  randomLabel: string;
  /** Every house invites only itself: the injection x ↦ {x}. */
  selfLabel: string;
  clearLabel: string;
  /** Header of the corner cell: rows are the writers, columns the invited houses. */
  cornerLabel: string;
  /** Header of the last column: is the house on its own list? */
  diagonalHead: string;
  toggleHint: string;
  buildNextLabel: string;
  buildAllLabel: string;
  /** Slots `{{x}}`: house x is on its own list, so it stays off the list nobody holds. */
  memberStep: string;
  /** Slots `{{x}}`: house x is not on its own list, so it goes on the list nobody holds. */
  outsiderStep: string;
  /** Before the list nobody holds is built. */
  buildHint: string;
  /** Slots `{{bar}}` (TeX), `{{free}}`: the finished list nobody holds, and how many possible lists no house holds. */
  builtLine: string;
  compareHint: string;
  /** Slots `{{x}}`, `{{list}}`, `{{bar}}`, `{{places}}` (TeX): where g(x) and the list nobody holds disagree. */
  differLine: string;
  /** Captions of the counter: n houses, the different lists they hold, and the 2ⁿ possible lists. */
  countLabels: { houses: string; held: string; possible: string };
  /** Shown when every house invites only itself. */
  selfNote: string;
  conclusion: string;
}

export interface CantorLabConfiguration {
  names: CountNames;
  table: CountTableConfiguration;
  bench: CountBenchConfiguration;
  lane: CountLaneConfiguration;
}
