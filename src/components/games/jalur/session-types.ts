import type { KeyId } from "./keypad";

/** What a pointer (or the keyboard) can point at: a seat of the window, a bank cell, a key or a page button. */
export interface Target {
  readonly slot?: number;
  readonly cell?: string;
  readonly key?: KeyId;
  readonly button?: "prev" | "next";
}

/** Seats and cells lit after a move. */
export interface Flash {
  readonly seats: number[];
  readonly cells: string[];
  readonly tone: "good" | "bad";
}

export type Phase = "naik" | "pacu" | "selesai";

export interface SessionState {
  phase: Phase;
  /** Next boarding rower. */
  item: number;
  /** Open call of the race. */
  call: number;
  /** Seat → rower boarded in this level. */
  explicit: Record<number, string>;
  /** Clans that keep boarding for ever by the skip rule (every seat of theirs is filled). */
  fullClans: number[];
  /** Every rower of every clan is seated (the race). */
  isAllFull: boolean;
  /** Seats whose rower's pair shows on the hull during the race. */
  known: number[];
  /** Bank cell → the seat number written on it. */
  cellSeat: Record<string, number>;
  /** First seat number of the window minus 1. */
  offset: number;
  typed: string;
  /** The halving work of a "who sits there?" call: the numbers so far. */
  work: number[];
  /** Seconds left before the open answer counts as slow (null: nothing timed). */
  timer: number | null;
  raceTime: number;
  progress: number;
  rival: number;
  travel: number;
  /** Rowing pace for the animation (0 idle … 1 surging). */
  beat: number;
  isRivalWarned: boolean;
  hover: Target | null;
  flash: Flash | null;
  spirit: number;
  mistakes: number;
  slow: number;
  over: number;
  isBusy: boolean;
  isDone: boolean;
}
