import type * as THREE from "three";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import type { Scene } from "./lane";
import type { Plan } from "./plan";

/** Number properties a set-builder sign may use. */
export type NumberTest = "sempurna" | "genap" | "ganjil" | "prima" | "semua";

/** The property φ of a set-builder sign {x | φ(x)}. */
export interface Where {
  /** Every listed tag must hold (items of the level's universe). */
  tags?: string[];
  /** Number property, checked on the whole numbers from `min` to `max`. */
  number?: NumberTest;
  min?: number;
  max?: number;
}

/** A warehouse: either a roster sign {a, b} (`items`) or a set-builder sign (`where`). */
export interface DepotSpec {
  items?: string[];
  where?: Where;
  /** Sign text as written (required for set-builder signs). */
  sign?: string;
}

export interface Spec {
  /** Items that set-builder signs choose from. */
  universe?: string[];
  depots: DepotSpec[];
  /** Crate contents exactly as written: order and repeats kept. */
  crates: string[][];
  lives: number;
  /** Seconds for the time star. */
  par: number;
  /** Belt speed in tiles per second; 0 = calm queue that waits. */
  belt: number;
  /** Seconds between arrivals on a moving belt. */
  every: number;
  /** Warehouses may be joined (two signs, one set). */
  merge?: boolean;
  /** Optional opening tip. */
  hint?: string;
}

/** In-world wording (flat keys; item names use `item-<kind>`). */
export interface Labels extends Record<string, string> {
  hudCrates: string;
  hudLives: string;
  hudTime: string;
  hudTwins: string;
  hudCrate: string;
  none: string;
  emptySet: string;
  emptyCrate: string;
  okEmpty: string;
  okRepeat: string;
  okBuilder: string;
  okOrder: string;
  okPlain: string;
  okReturn: string;
  badReturn: string;
  wrongExtra: string;
  wrongMissing: string;
  lost: string;
  blockedTwin: string;
  mergeOk: string;
  mergeBad: string;
  pickCrateFirst: string;
  pickDepot: string;
  callEmpty: string;
  loseLives: string;
  winNote: string;
  boat: string;
}

export interface Depot {
  index: number;
  spec: DepotSpec;
  /** Canonical extension: sorted, without repeats. */
  set: string[];
  sign: string;
  group: THREE.Group;
  /** Its lines on the sign board (more than one once others join it). */
  signs: THREE.Sprite[];
  body: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  /** Number tag on the roof ridge. */
  badge: THREE.Sprite;
  /** Index of the warehouse this one was joined into (itself if not joined). */
  host: number;
}

export interface Crate {
  id: number;
  items: string[];
  group: THREE.Group;
  x: number;
  busy: boolean;
  /** The numbers of a crate of numbers, as large rows over the lid. */
  rows: THREE.Object3D | null;
}

export interface PlayState {
  time: number;
  lives: number;
  mistakes: number;
  resolved: number;
  spawned: number;
  clock: number;
  selected: number | null;
  pickedDepot: number | null;
  hovered: THREE.Object3D | null;
  over: boolean;
}

export interface World {
  stage: IsoStage;
  tw: Tweener;
  spec: Spec;
  labels: Labels;
  emit: (event: GameEvent) => void;
  depots: Depot[];
  crates: Crate[];
  boat: THREE.Group;
  /** Layout in use for the canvas (see `plan.ts`). */
  plan: Plan;
  scene: Scene;
  state: PlayState;
  markers: { hover: THREE.Mesh; select: THREE.Mesh; depot: THREE.Mesh };
  tag: { sprite: THREE.Sprite | null; owner: number | null };
}
