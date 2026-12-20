import { type Houses } from "./rules";

/** Mutable session state (lives in the session closure) and the HUD built from it. */
export type Phase = "declare" | "place" | "audit";

/** What a pointer (or the keyboard) can point at. */
export interface Target {
  /** Villager figure (instance key: the name, or `name@plot` / `name@g` in audits). */
  readonly figure?: string;
  readonly plot?: number;
  readonly line?: number;
  readonly rope?: number;
  readonly declare?: number;
  readonly action?: "check" | "roofs" | "kabar" | "gate";
}

export interface SessionState {
  phase: Phase;
  houses: Houses;
  /** Villagers waiting at the gate, and those still on the road. */
  gate: string[];
  pending: string[];
  /** Testimonies struck out as false. */
  struck: number[];
  /** Villagers housed from the gate so far (news arrives by this count). */
  placed: number;
  roofs: number;
  labor: number;
  moves: number;
  chances: number;
  mistakes: number;
  proposal: number;
  selected: { readonly figure?: string; readonly plot?: number } | null;
  hover: Target | null;
  hoverKey: string;
  /** Explanations from the last council, shown again on hover. */
  readonly why: Map<string, string>;
  /** One-time teaching notes already shown. */
  readonly told: Set<string>;
  time: number | null;
  arriveIn: number;
  isBusy: boolean;
  isDone: boolean;
}
