import { filter, findLastIndex, flatMap, map, times } from "lodash-es";
import { match } from "ts-pattern";
import { wantOf } from "./rules";
import type { DaftarStep, PlaySource, Rule, Spec, TimbangStep } from "./types";

/**
 * Turns the steps of a level into rounds: a volley or a judgement each. A
 * list step becomes one volley per row (when the player fires the rows)
 * and the diagonal volley. Every round knows which grid Kak Ros shows.
 */

/** Kak Ros' board: one record row, a sent pattern above the record, or a list with its diagonal. */
export type Grid = { readonly mode: "satu" } | { readonly mode: "pola"; readonly rule: Rule } | { readonly mode: "daftar"; readonly list: number; readonly row: number | null };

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

export function expandSteps(spec: Spec): Expanded {
  const { steps } = spec;
  const width = spec.cannons;
  const start = spec.start ?? 1;
  const lists = filter(steps, (step): step is DaftarStep => step.kind === "daftar");
  const raw = flatMap(steps, (step, index): RawRound[] =>
    match(step)
      .with({ kind: "salvo" }, ({ source, label, call, hint }): SalvoRound[] => {
        const grid: Grid = source.kind === "pola" ? { mode: "pola", rule: source.rule } : { mode: "satu" };
        return [{ kind: "salvo", source, label, call, hint: !!hint, grid, want: wantOf(source, width, start, []) }];
      })
      .with({ kind: "timbang" }, (timbangStep) => [{ kind: "timbang" as const, step: timbangStep }])
      .with({ kind: "daftar" }, (daftarStep): SalvoRound[] => {
        const { fire, call, diagLabel, diagCall } = daftarStep;
        const list = filter(steps.slice(0, index), { kind: "daftar" }).length;
        const rules = map(daftarStep.rows, "rule");
        const rows = fire
          ? map(daftarStep.rows, ({ rule, label }, r): SalvoRound => ({
              kind: "salvo",
              source: { kind: "himpunan", rule },
              label,
              call: r === 0 ? call : undefined,
              hint: false,
              grid: { mode: "daftar", list, row: r },
              want: wantOf({ kind: "himpunan", rule }, width, start, []),
              listRow: r,
            }))
          : [];
        const diagonal: SalvoRound = {
          kind: "salvo",
          source: { kind: "diagonal" },
          label: diagLabel,
          call: fire ? diagCall : (call ?? diagCall),
          hint: false,
          grid: { mode: "daftar", list, row: null },
          want: wantOf({ kind: "diagonal" }, width, start, rules),
        };
        return [...rows, diagonal];
      })
      .exhaustive()
  );
  const rounds = map(raw, (entry, index): Round =>
    entry.kind === "timbang" ? { ...entry, shows: findLastIndex(raw.slice(0, index), { kind: "salvo" }) } : entry
  );
  return { rounds, lists };
}

/** Rows Kak Ros' board needs for a round's grid (without the column heads). */
export const gridHeight = (grid: Grid, lists: DaftarStep[]) =>
  match(grid)
    .with({ mode: "satu" }, () => 1)
    .with({ mode: "pola" }, () => 2)
    .with({ mode: "daftar" }, ({ list }) => (lists[list]?.rows.length ?? 0) + 1)
    .exhaustive();

/** Index of the volley whose grid a round shows. */
export const gridRoundOf = (rounds: Round[], index: number) => {
  const round = rounds[index];
  return round?.kind === "timbang" ? round.shows : index;
};

/** Placeholder list of w falses (no cannon fired yet). */
export const none = (width: number) => times(width, () => false);
