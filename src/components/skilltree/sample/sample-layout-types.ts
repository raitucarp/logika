/** The sample tree as laid out when the page is built: plain data, handed to the browser ready to draw. */
import type { Skill } from "@/lib/skills/skill-types";
import type { Point } from "./ink-shapes";

/** A drawing's own units; the browser scales them to the width it has. */
export interface FieldSize {
  readonly width: number;
  readonly height: number;
}

/** A link drawn as a brush stroke, with the two things it joins so a chosen path can light it. */
export interface InkStroke {
  readonly key: string;
  readonly from: string;
  readonly to: string;
  /** The filled outline of the stroke. */
  readonly outline: string;
  /** How many skill links the stroke carries. */
  readonly weight: number;
  /** A way that is one of several (any one of them opens the skill). */
  readonly isAlternative: boolean;
}

/** One chapter as a dot in its part's cluster, seen from far away. */
export interface ClusterDot extends Point {
  readonly chapterId: string;
}

/** One part of the curriculum as a cluster of its chapters. */
export interface PlacedCluster extends Point {
  readonly partId: string;
  /** The rank a reader holds once the part is theirs. */
  readonly title: string;
  readonly radius: number;
  readonly dots: readonly ClusterDot[];
  /** Only the sample's own part opens to the closer views. */
  readonly isSample: boolean;
}

export interface FarLayout {
  readonly size: FieldSize;
  readonly wordsWidth: number;
  readonly isColumn: boolean;
  readonly clusters: readonly PlacedCluster[];
  readonly strokes: readonly InkStroke[];
}

/** One chapter as a carved stamp, named by what the reader can do once it is theirs. */
export interface PlacedStamp extends Point {
  readonly chapterId: string;
  readonly classTitle: string;
  /** What the chapter makes the reader able to do. */
  readonly ability: string;
  readonly outline: string;
  readonly skillCount: number;
}

/** Another part this one feeds, where its bundled strokes arrive. */
export interface ExitTag extends Point {
  readonly partId: string;
  readonly title: string;
  readonly linkCount: number;
  /** The chapters whose links reach this part. */
  readonly sources: readonly string[];
  /** How far the words are moved from the point, in percent of their own size, so they sit outside the fan. */
  readonly shiftX: number;
  readonly shiftY: number;
}

export interface MiddleLayout {
  readonly size: FieldSize;
  /** How wide the words beside each stamp may run. */
  readonly wordsWidth: number;
  /** In one column the parts fed are listed above the tree rather than spread on an arc. */
  readonly isColumn: boolean;
  readonly stamps: readonly PlacedStamp[];
  readonly strokes: readonly InkStroke[];
  readonly exits: readonly ExitTag[];
  /** Strokes from chapters to the parts they feed, gathered through one trunk. */
  readonly exitStrokes: readonly InkStroke[];
}

/** One skill as a small seal inside its chapter. */
export interface PlacedSeal extends Point {
  readonly skill: Skill;
  readonly outline: string;
}

/** A chapter this one builds on, standing at the foot of its tree. */
export interface GateSeal extends Point {
  readonly chapterId: string;
  readonly classTitle: string;
  readonly outline: string;
}

export interface NearLayout {
  readonly chapterId: string;
  readonly size: FieldSize;
  readonly wordsWidth: number;
  readonly isColumn: boolean;
  readonly seals: readonly PlacedSeal[];
  readonly gates: readonly GateSeal[];
  readonly strokes: readonly InkStroke[];
}

/** The three views drawn for one width of screen. */
export interface ViewLayouts {
  readonly far: FarLayout;
  readonly middle: MiddleLayout;
  readonly near: Readonly<Record<string, NearLayout>>;
}

/** The wide views, and narrow ones for phones, where the middle and near views stand in one column. */
export interface SampleLayout extends ViewLayouts {
  readonly partId: string;
  readonly partTitle: string;
  readonly narrow: ViewLayouts;
}
