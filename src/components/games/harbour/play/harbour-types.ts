import type { GameEvent } from "../../engine/types";
import type { DepotSpecification, Labels, Specification } from "../../dermaga/types";

/**
 * The play of Dermaga Rempah as plain data: every click, key and frame turns one state into the next and names the
 * events the page should hear. Nothing here knows about three.js; the scene only draws what the state says.
 */

/** Where the belt starts and ends, in tiles from the boat: the timing of every level is measured in these. */
export const LANE = { start: -0.4, end: 10.9 } as const;
/** A calm queue holds a few crates, each waiting in its slot counted back from the front of the belt. */
export const QUEUE = { capacity: 4, gap: 1.75, front: LANE.end - 1.1, delay: 0.5 } as const;
/** Room a crate needs at the start of a moving belt before the next one may follow. */
export const BELT_GAP = 1.5;

/** How long each movement takes, in seconds; a crate in one of them neither rides nor can be sent. */
export const TIMING = {
  hop: 0.55,
  bump: 0.55,
  flight: 0.77,
  splash: 0.5,
  /** Between the last crate settling and the result card. */
  winDelay: 0.9,
  /** How long a mark (a cross, a +1, a burst) stays to be seen. */
  mark: 1.6,
  /** A slow frame never moves the harbour on by more than this. */
  longestFrame: 0.05,
} as const;

export interface WarehouseDestination {
  readonly kind: "warehouse";
  readonly index: number;
}

export interface BoatDestination {
  readonly kind: "boat";
}

/** A spot on the belt, in tiles from the boat. */
export interface BeltDestination {
  readonly kind: "belt";
  readonly x: number;
}

export type Destination = WarehouseDestination | BoatDestination | BeltDestination;

export interface Bump {
  readonly destination: Destination;
  readonly at: number;
}

export interface HarbourCrate {
  readonly id: number;
  /** Contents exactly as written: order and repeats kept. */
  readonly items: readonly string[];
  /** Tiles along the belt from the boat. */
  readonly x: number;
  readonly arrivedAt: number;
  /** Stage time until which it is hopping on or bouncing back. */
  readonly busyUntil: number;
  /** The last wrong target it lurched toward. */
  readonly bump: Bump | null;
}

export type DepartureKind = "warehouse" | "boat" | "sea";

/** A crate leaving the belt: flying into a warehouse, back aboard, or over the end into the sea. */
export interface Departure {
  readonly crate: HarbourCrate;
  readonly kind: DepartureKind;
  /** The warehouse it flies into (its own index for the boat and the sea). */
  readonly index: number;
  readonly at: number;
}

export type MarkKind = "miss" | "gain" | "return" | "splash" | "join";

export interface Mark {
  readonly id: number;
  readonly kind: MarkKind;
  readonly place: Destination;
  readonly at: number;
}

export interface PendingWin {
  readonly stars: 1 | 2 | 3;
  readonly note: string;
  readonly at: number;
}

export interface HarbourState {
  /** Stage time: always runs, so movements finish after the level ends. */
  readonly now: number;
  /** Play time: stops when the level ends. */
  readonly time: number;
  readonly lives: number;
  readonly mistakes: number;
  readonly resolved: number;
  readonly spawned: number;
  /** Seconds since the last crate came off the boat. */
  readonly clock: number;
  readonly crates: readonly HarbourCrate[];
  readonly departures: readonly Departure[];
  readonly marks: readonly Mark[];
  readonly nextMarkId: number;
  /** For each warehouse, the one it was joined into (itself while it stands alone). */
  readonly hosts: readonly number[];
  /** For each warehouse, the signs it shows: its own and those of the warehouses joined into it. */
  readonly signLines: readonly (readonly number[])[];
  /** When each warehouse was joined into another, for its closing. */
  readonly joinedAt: readonly (number | null)[];
  readonly selected: number | null;
  /** The first warehouse of a join, waiting for its twin. */
  readonly picked: number | null;
  readonly isOver: boolean;
  readonly pendingWin: PendingWin | null;
  readonly shakenAt: number | null;
}

/** A warehouse as the level defines it; which one it is joined into lives in the state. */
export interface HarbourWarehouse {
  readonly index: number;
  readonly specification: DepotSpecification;
  /** Canonical extension: sorted, without repeats. */
  readonly set: string[];
  readonly sign: string;
}

export interface HarbourRules {
  readonly specification: Specification;
  readonly labels: Labels;
  readonly warehouses: readonly HarbourWarehouse[];
}

/** One step of play: the next state and what the page should hear about it. */
export interface Transition {
  readonly state: HarbourState;
  readonly events: readonly GameEvent[];
}
