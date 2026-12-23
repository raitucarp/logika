/**
 * The ability each stamp is carved with: a picture of what the chapter lets the reader do, not of its subject's name.
 * Chapters outside the sample fall back to a plain seal.
 */
import type { IconType } from "react-icons";
import { GiAbacus, GiKnapsack, GiLinkedRings, GiOuroboros, GiScales, GiStoneBlock, GiWindmill } from "react-icons/gi";

const ICON_BY_CHAPTER: Readonly<Record<string, IconType>> = {
  /** Sorting things into a bag, and knowing what is inside. */
  "sfr.set": GiKnapsack,
  /** Linking things to one another. */
  "sfr.rel": GiLinkedRings,
  /** A mill: every input turned into exactly one output. */
  "sfr.fun": GiWindmill,
  /** Weighing collections, even endless ones. */
  "sfr.siz": GiScales,
  /** Counting beads into ever larger numbers. */
  "sfr.arith": GiAbacus,
  /** The serpent that swallows its tail: infinity tamed. */
  "sfr.infinite": GiOuroboros,
};

/** The stamp's picture for a chapter. */
export const abilityIconOf = (chapterId: string): IconType => ICON_BY_CHAPTER[chapterId] ?? GiStoneBlock;
