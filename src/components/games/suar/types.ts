/**
 * Data shapes for "Mercusuar Sandi Belitung". Every word the player reads
 * comes from `src/data/games/fungsi-parsial.json`; code only references keys.
 * Signals (the set A) and replies (the set B) are named by their in-world text.
 */

export type { Labels } from "./labels";

/** An entry of the code book: the pair ⟨signal, reply⟩. */
export type Pair = [string, string];

/** A boat that comes in during the night. */
export interface BoatSpecification {
  /** The light it flashes: a signal of A, or for a reverse question the reply of B it asks about. */
  readonly signal: string;
  /** Koh Ahong's reverse question: "which signal is answered with this reply?" */
  readonly reverse?: boolean;
}

export interface Specification {
  /** Title of the code book (or of the rule lamp) on the watch desk. */
  readonly title: string;
  /** The signals boats show (lantern colours): the set A (columns of the book). */
  readonly signals: string[];
  /** The answers the signal lamp can give: the set B (rows of the book, buttons of the lamp). */
  readonly replies: string[];
  /** Lantern colour of each signal (signals are the colours of the boats' lanterns). */
  readonly lamps?: Record<string, string>;
  /** The book as it lies on the desk when the night begins (graph mode). */
  readonly book?: Pair[];
  /** Rule mode: the lamp follows these lines instead of a book… */
  readonly rule?: string[];
  /** …and these are its answers (a signal missing here is undefined). */
  readonly answers?: Record<string, string>;
  /** Why a signal has no answer (rule mode), told when the player invents one. */
  readonly why?: Record<string, string>;
  /** Tonight's message: when present the book must be edited before the watch. */
  readonly notes?: string[];
  /** The book the message asks for (a signal missing here stays dark). */
  readonly target?: Record<string, string>;
  /** Tonight every signal must get a reply: the book must be total. */
  readonly total?: boolean;
  readonly boats: BoatSpecification[];
  /** Channels between the boulders (2 or 3). */
  readonly lanes: number;
  /** Seconds a boat needs to sail up to the answer line, and between launches. */
  readonly sail: number;
  readonly gap: number;
  /** Boats that may run aground before the night is lost. */
  readonly hulls: number;
  /** Storm: seconds a waiting boat holds before the wind drives it onto the rocks. */
  readonly drift?: number;
  /** Book edits over par still allowed for three and for two stars (default `[1, 3]`). */
  readonly slack?: [number, number];
}
