import { constant, filter, findLastIndex, flatMap, map, times } from "lodash-es";
import { match } from "ts-pattern";
import { wantOf } from "./rules";
import type { DaftarStep, PlaySource, Rule, Specification, TimbangStep, Step, SalvoStep, ListRow } from "./types";

interface WhenDaftarGridInput {
  list: number;
}

/**
 * Turns the steps of a level into rounds: a volley or a judgement each. A
 * list step becomes one volley per row (when the player fires the rows)
 * and the diagonal volley. Every round knows which grid Kak Ros shows.
 */

/** Kak Ros' board: one record row, a sent pattern above the record, or a list with its diagonal. */
export type Grid =
  | { readonly mode: "satu" }
  | { readonly mode: "pola"; readonly rule: Rule }
  | { readonly mode: "daftar"; readonly list: number; readonly row: number | null };

export interface SalvoRound {
  readonly kind: "salvo";
  readonly source: PlaySource;
  readonly label: string;
  readonly call?: string;
  readonly hint: boolean;
  readonly grid: Grid;
  /** Which cannons should fire. */
  readonly want: boolean[];
  /** Row of the list this volley records (list rows only). */
  readonly listRow?: number;
}

export interface TimbangRound {
  readonly kind: "timbang";
  readonly step: TimbangStep;
  /** The latest volley before it, whose board stays up (or −1). */
  readonly shows: number;
}

export type Round = SalvoRound | TimbangRound;

/** A round before the board that stays up for it is known. */
type RawRound = SalvoRound | Omit<TimbangRound, "shows">;

export interface Expanded {
  readonly rounds: Round[];
  readonly lists: DaftarStep[];
}

const isDaftar = (step: Step): step is DaftarStep => step.kind === "daftar";

export function expandSteps(specification: Specification): Expanded {
  const { steps } = specification;
  const width = specification.cannons;
  const start = specification.start ?? 1;
  const lists = filter(steps, isDaftar);
  const expandStep = (step: Step, index: number): RawRound[] => {
    const whenSalvo = ({ source, label, call, hint }: SalvoStep): SalvoRound[] => {
      const grid: Grid = source.kind === "pola" ? { mode: "pola", rule: source.rule } : { mode: "satu" };
      return [{ kind: "salvo", source, label, call, hint: !!hint, grid, want: wantOf(source, width, start, []) }];
    };
    const whenTimbang = (timbangStep: TimbangStep) => [{ kind: "timbang" as const, step: timbangStep }];
    const whenDaftarStep = (daftarStep: DaftarStep): SalvoRound[] => {
      const { fire, call, diagonalLabel, diagonalCall } = daftarStep;
      const list = filter(steps.slice(0, index), { kind: "daftar" }).length;
      const rules = map(daftarStep.rows, "rule");
      const createListSalvo = ({ rule, label }: ListRow, index: number): SalvoRound => ({
        kind: "salvo",
        source: { kind: "himpunan", rule },
        label,
        call: index === 0 ? call : undefined,
        hint: false,
        grid: { mode: "daftar", list, row: index },
        want: wantOf({ kind: "himpunan", rule }, width, start, []),
        listRow: index,
      });
      const rows = fire ? map(daftarStep.rows, createListSalvo) : [];
      const diagonal: SalvoRound = {
        kind: "salvo",
        source: { kind: "diagonal" },
        label: diagonalLabel,
        call: fire ? diagonalCall : (call ?? diagonalCall),
        hint: false,
        grid: { mode: "daftar", list, row: null },
        want: wantOf({ kind: "diagonal" }, width, start, rules),
      };
      return [...rows, diagonal];
    };
    return match(step)
      .with({ kind: "salvo" }, whenSalvo)
      .with({ kind: "timbang" }, whenTimbang)
      .with({ kind: "daftar" }, whenDaftarStep)
      .exhaustive();
  };
  const raw = flatMap(steps, expandStep);
  const attachShownSalvo = (entry: RawRound, index: number): Round =>
    entry.kind === "timbang" ? { ...entry, shows: findLastIndex(raw.slice(0, index), { kind: "salvo" }) } : entry;
  const rounds = map(raw, attachShownSalvo);
  return { rounds, lists };
}

/** Rows Kak Ros' board needs for a round's grid (without the column heads). */
export const gridHeight = (grid: Grid, lists: DaftarStep[]) => {
  const whenDaftarGrid = ({ list }: WhenDaftarGridInput) => (lists[list]?.rows.length ?? 0) + 1;
  return match(grid)
    .with({ mode: "satu" }, constant(1))
    .with({ mode: "pola" }, constant(2))
    .with({ mode: "daftar" }, whenDaftarGrid)
    .exhaustive();
};

/** Index of the volley whose grid a round shows. */
export const gridRoundOf = (rounds: Round[], index: number) => {
  const round = rounds[index];
  return round?.kind === "timbang" ? round.shows : index;
};

/** Placeholder list of w falses (no cannon fired yet). */
export const none = (width: number) => times(width, constant(false));
