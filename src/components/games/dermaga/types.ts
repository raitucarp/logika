/** Number properties a set-builder sign may use. */
export type NumberTest = "sempurna" | "genap" | "ganjil" | "prima" | "semua";

/** The property φ of a set-builder sign {x | φ(x)}. */
export interface Where {
  /** Every listed tag must hold (items of the level's universe). */
  readonly tags?: string[];
  /** Number property, checked on the whole numbers from `min` to `max`. */
  readonly number?: NumberTest;
  readonly min?: number;
  readonly max?: number;
}

/** A warehouse: either a roster sign {a, b} (`items`) or a set-builder sign (`where`). */
export interface DepotSpecification {
  readonly items?: string[];
  readonly where?: Where;
  /** Sign text as written (required for set-builder signs). */
  readonly sign?: string;
}

export interface Specification {
  /** Items that set-builder signs choose from. */
  readonly universe?: string[];
  readonly depots: DepotSpecification[];
  /** Crate contents exactly as written: order and repeats kept. */
  readonly crates: string[][];
  readonly lives: number;
  /** Seconds for the time star. */
  readonly targetSeconds: number;
  /** Belt speed in tiles per second; 0 = calm queue that waits. */
  readonly belt: number;
  /** Seconds between arrivals on a moving belt. */
  readonly every: number;
  /** Warehouses may be joined (two signs, one set). */
  readonly merge?: boolean;
  /** Optional opening tip. */
  readonly hint?: string;
}

/** In-world wording (flat keys; item names use `item-<kind>`). */
export interface Labels extends Record<string, string> {
  readonly hudCrates: string;
  readonly hudLives: string;
  readonly hudTime: string;
  readonly hudTwins: string;
  readonly hudCrate: string;
  readonly none: string;
  readonly emptySet: string;
  readonly emptyCrate: string;
  readonly okEmpty: string;
  readonly okRepeat: string;
  readonly okBuilder: string;
  readonly okOrder: string;
  readonly okPlain: string;
  readonly okReturn: string;
  readonly badReturn: string;
  readonly wrongExtra: string;
  readonly wrongMissing: string;
  readonly lost: string;
  readonly blockedTwin: string;
  readonly mergeOk: string;
  readonly mergeBad: string;
  readonly pickCrateFirst: string;
  readonly pickDepot: string;
  readonly callEmpty: string;
  readonly loseLives: string;
  readonly winNote: string;
  readonly boat: string;
}
