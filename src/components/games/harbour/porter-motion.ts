import { filter, last, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import type { HarbourLayout } from "./harbour-layout";
import { PIER_HEIGHTS } from "./harbour-layout";
import type { Mark, MarkKind } from "./play/harbour-types";

/** How a porter answers what just happened near him. */
export type PorterReaction = "cheer" | "wave" | "slump";

export interface PorterCue {
  readonly at: number;
  readonly reaction: PorterReaction;
  /** Where it happened: the porter turns to look. */
  readonly toward: Place;
}

export interface PorterPose {
  /** Height of the feet above the porter's spot. */
  readonly lift: number;
  /** Turn about the upright, toward what he looks at; 0 faces the belt. */
  readonly turn: number;
  /** Lean forward, in radians. */
  readonly lean: number;
  /** Each arm swung out from the body, in radians: 0 hangs down, π points up. */
  readonly leftArm: number;
  readonly rightArm: number;
}

/** A reaction plays this long, then the porter settles back. */
export const REACTION_SECONDS = 0.9;
const HOP_SECONDS = 0.45;
const HOP_HEIGHT = 0.07;

const restingPose = (breath: number): PorterPose => ({
  lift: 0,
  turn: 0,
  lean: Math.sin(breath * 1.3) * 0.02,
  leftArm: 0.12 + Math.sin(breath * 1.7) * 0.03,
  rightArm: 0.12 + Math.sin(breath * 1.7 + 1) * 0.03,
});

/** Eases in and out over the reaction: 0 at both ends, 1 in the middle. */
const swell = (age: number) => Math.sin((Math.PI * age) / REACTION_SECONDS);

const towardTurn = (spot: Place, [x, , z]: Place) => Math.atan2(x - spot[0], z - spot[2]);

/** The porter's pose at `now`, breathing at rest or answering his latest cue. */
export function porterPoseAt(spot: Place, now: number, cue: PorterCue | null): PorterPose {
  const rest = restingPose(now);
  const age = cue ? now - cue.at : Number.POSITIVE_INFINITY;
  if (!cue || age < 0 || age > REACTION_SECONDS) return rest;
  const strength = swell(age);
  const turn = towardTurn(spot, cue.toward) * Math.min(1, strength * 2);
  const hop = age < HOP_SECONDS ? Math.sin((Math.PI * age) / HOP_SECONDS) * HOP_HEIGHT : 0;
  const cheer = (): PorterPose => ({
    ...rest,
    turn,
    lift: hop,
    leftArm: 0.1 + strength * 2.5,
    rightArm: 0.1 + strength * 2.5,
  });
  const wave = (): PorterPose => ({ ...rest, turn, rightArm: 0.2 + strength * (2.2 + Math.sin(age * 22) * 0.35) });
  const slump = (): PorterPose => ({ ...rest, turn, lean: strength * 0.38, leftArm: 0.05, rightArm: 0.05 });
  return match(cue.reaction).with("cheer", cheer).with("wave", wave).with("slump", slump).exhaustive();
}

/** On the apron between the first two warehouses, clear of the sacks and the tray. */
export const quayPorterSpot = ({ warehouses: [first] }: HarbourLayout): Place => [first.x + 1.1, 0, -0.82];

/** At the landward end of the pier, beside the boat he unloads. */
export const boatPorterSpot = ({ pier }: HarbourLayout): Place => [pier.left + 0.7, PIER_HEIGHTS.top, 1.38];

type ReactionTable = Readonly<Partial<Record<MarkKind, PorterReaction>>>;

/** The warehouse porter cheers a crate in or two signs joined, and hangs his head at a wrong door. */
export const QUAY_REACTIONS: ReactionTable = { gain: "cheer", join: "cheer", miss: "slump" };
/** The boat porter waves a crate back aboard and hangs his head when one goes into the sea. */
export const BOAT_REACTIONS: ReactionTable = { return: "wave", splash: "slump" };

const byTime = ({ at }: Mark) => at;

/** Where in the harbour a mark happened. */
export type MarkPlacer = (mark: Mark) => Place;

/** The newest mark this porter answers, with where it happened. */
export function cueFrom(marks: readonly Mark[], reactions: ReactionTable, placeOf: MarkPlacer): PorterCue | null {
  const isAnswered = ({ kind }: Mark) => reactions[kind] !== undefined;
  const newest = last(sortBy(filter(marks, isAnswered), byTime));
  const reaction = newest && reactions[newest.kind];
  return newest && reaction ? { at: newest.at, reaction, toward: placeOf(newest) } : null;
}
