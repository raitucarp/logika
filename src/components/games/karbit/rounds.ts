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
export type Grid = { mode: "satu" } | { mode: "pola"; rule: Rule } | { mode: "daftar"; list: number; row: number | null };

export interface SalvoRound {
  kind: "salvo";
  source: PlaySource;
  label: string;
  call?: string;
  hint: boolean;
  grid: Grid;
  /** Which cannons should fire. */
  want: boolean[];
  /** Row of the list this volley records (list rows only). */
  listRow?: number;
}

export interface TimbangRound {
  kind: "timbang";
  step: TimbangStep;
  /** The latest volley before it, whose board stays up (or −1). */
  shows: number;
}

export type Round = SalvoRound | TimbangRound;

export interface Expanded {
  rounds: Round[];
  lists: DaftarStep[];
}

export function expandSteps(spec: Spec): Expanded {
  const w = spec.cannons;
  const start = spec.start ?? 1;
  const lists = filter(spec.steps, (s): s is DaftarStep => s.kind === "daftar");
  const raw = flatMap(spec.steps, (step, idx): Omit<Round, "shows">[] =>
    match(step)
      .with({ kind: "salvo" }, (s): SalvoRound[] => {
        const grid: Grid = s.source.kind === "pola" ? { mode: "pola", rule: s.source.rule } : { mode: "satu" };
        return [{ kind: "salvo", source: s.source, label: s.label, call: s.call, hint: !!s.hint, grid, want: wantOf(s.source, w, start, []) }];
      })
      .with({ kind: "timbang" }, (s) => [{ kind: "timbang" as const, step: s }])
      .with({ kind: "daftar" }, (s): SalvoRound[] => {
        const list = filter(spec.steps.slice(0, idx), { kind: "daftar" }).length;
        const rules = map(s.rows, "rule");
        const rows = s.fire
          ? map(s.rows, (row, r): SalvoRound => ({
              kind: "salvo",
              source: { kind: "himpunan", rule: row.rule },
              label: row.label,
              call: r === 0 ? s.call : undefined,
              hint: false,
              grid: { mode: "daftar", list, row: r },
              want: wantOf({ kind: "himpunan", rule: row.rule }, w, start, []),
              listRow: r,
            }))
          : [];
        const diagonal: SalvoRound = {
          kind: "salvo",
          source: { kind: "diagonal" },
          label: s.diagLabel,
          call: s.fire ? s.diagCall : (s.call ?? s.diagCall),
          hint: false,
          grid: { mode: "daftar", list, row: null },
          want: wantOf({ kind: "diagonal" }, w, start, rules),
        };
        return [...rows, diagonal];
      })
      .exhaustive()
  );
  const rounds = map(raw, (r, i): Round =>
    r.kind === "timbang" ? { ...(r as TimbangRound), shows: findLastIndex(raw.slice(0, i), { kind: "salvo" }) } : (r as SalvoRound)
  );
  return { rounds, lists };
}

/** Rows Kak Ros' board needs for a round's grid (without the column heads). */
export const gridHeight = (grid: Grid, lists: DaftarStep[]) =>
  match(grid)
    .with({ mode: "satu" }, () => 1)
    .with({ mode: "pola" }, () => 2)
    .with({ mode: "daftar" }, (g) => (lists[g.list]?.rows.length ?? 0) + 1)
    .exhaustive();

/** Index of the volley whose grid a round shows. */
export const gridRoundOf = (rounds: Round[], i: number) => {
  const r = rounds[i];
  return r?.kind === "timbang" ? r.shows : i;
};

/** Placeholder list of w falses (no cannon fired yet). */
export const none = (w: number) => times(w, () => false);
