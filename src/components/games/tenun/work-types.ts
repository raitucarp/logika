import type { ToolKind } from "./order";
import { type Pair, type Relation } from "./rules";

/**
 * The workbench of one order as a pure value, and what every tool does to
 * it. Craft orders transform the threads on the bench; closure orders splice
 * powers Rⁿ⁺¹ = Rⁿ | R and keep their union on the cloth.
 */
export interface Work {
  readonly isLoaded: boolean;
  /** Threads on the bench (craft) or on the cloth R ∪ R² ∪ … (closure). */
  readonly relation: Relation;
  /** Pegs lit by Menyorot: the bench then holds a set, not threads. */
  readonly set: string[] | null;
  /** Formula of what the bench holds (Unicode). */
  readonly expression: string;
  readonly isAtomic: boolean;
  /** Only spools, ∪ and ∖ so far: threads keep the ink of their spool. */
  readonly isPure: boolean;
  /** Closure: the latest power Rⁿ, its n, and a chain of n steps behind each pair. */
  readonly current: Relation;
  readonly exponent: number;
  readonly isIdDone: boolean;
  readonly chains: Record<string, string[]>;
  readonly currentChains: Record<string, string[]>;
  /** The last tool and the bench before it (to explain a swapped splice). */
  readonly last: { readonly kind: ToolKind; readonly before: Relation; readonly spool?: string } | null;
}

export type Note =
  | { readonly kind: "balik"; readonly count: number; readonly isTwice: boolean }
  | {
      readonly kind: "sambung";
      readonly spool: string;
      readonly links: [string, string, string][];
      readonly count: number;
    }
  | { readonly kind: "pangkas"; readonly cut: Pair[]; readonly kept: number }
  | { readonly kind: "sorot"; readonly set: string[] }
  | { readonly kind: "gabung"; readonly spool: string; readonly added: number }
  | { readonly kind: "buang"; readonly spool: string; readonly removed: Pair[] }
  | { readonly kind: "power"; readonly count: number; readonly fresh: Relation; readonly isEmptyCase: boolean }
  | { readonly kind: "id"; readonly added: number };

export type Outcome =
  | { readonly kind: "empty" }
  | { readonly kind: "needA" }
  | { readonly kind: "onSet" }
  | { readonly kind: "done"; readonly work: Work; readonly note: Note };
