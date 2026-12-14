import { map, times } from "lodash-es";
import { match } from "ts-pattern";
import { ruleBits } from "./rules";
import { gridRoundOf, type Expanded } from "./rounds";
import { listHead } from "./text";
import type { Labels } from "./types";

/**
 * What Kak Ros' board on the far bank shows for a round: the pattern she
 * sent, the pattern she records as the cannons fire, or the list of
 * patterns with its diagonal ringed and the flipped diagonal below.
 */

export type Look = "on" | "off" | "blank" | "bad";

export interface CellView {
  text: string;
  look: Look;
  /** A diagonal cell (row k, place k) of a list. */
  ring: boolean;
}

export interface RowView {
  head: string;
  cells: CellView[];
  /** The row being fired now. */
  current: boolean;
}

/** The volley in play: what fired, what is judged, and whether it is already clean. */
export interface Live {
  fired: boolean[];
  judged: boolean[];
  solved: boolean;
}

const solvedCells = (bits: boolean[], ring = -1): CellView[] =>
  map(bits, (b, i) => ({ text: b ? "1" : "0", look: b ? "on" : "off", ring: i === ring }));

const blankCells = (w: number, ring = -1): CellView[] => times(w, (i) => ({ text: "", look: "blank", ring: i === ring }));

/** A row as it is being fired: fired cannons read 1, judged silent ones 0; mistakes show as "bad". */
const liveCells = (want: boolean[], live: Live, ring = -1): CellView[] =>
  map(want, (b, i): CellView => {
    const at = { ring: i === ring };
    if (live.fired[i]) return { text: "1", look: b ? "on" : "bad", ...at };
    if (live.judged[i]) return { text: "0", look: b ? "bad" : "off", ...at };
    return { text: "", look: "blank", ...at };
  });

export function gridRows(ex: Expanded, labels: Labels, w: number, start: number, at: number, live: Live): RowView[] {
  const gi = gridRoundOf(ex.rounds, at);
  const round = ex.rounds[gi];
  if (!round || round.kind !== "salvo") return [];
  const playing = gi === at && !live.solved;
  const record = (bits: boolean[], ring = -1) => (playing ? liveCells(bits, live, ring) : solvedCells(bits, ring));
  return match(round.grid)
    .with({ mode: "satu" }, () => [{ head: labels.headRecord, cells: record(round.want), current: true }])
    .with({ mode: "pola" }, (g) => [
      { head: labels.headSent, cells: solvedCells(ruleBits(g.rule, w, start)), current: false },
      { head: labels.headRecord, cells: record(round.want), current: true },
    ])
    .with({ mode: "daftar" }, (g) => {
      const list = ex.lists[g.list];
      const diagonal = g.row === null;
      const rows = map(list?.rows ?? [], (row, k): RowView => {
        const bits = ruleBits(row.rule, w, start);
        const ring = diagonal ? k : -1;
        const cells = k === g.row ? record(bits) : diagonal || k < (g.row ?? 0) ? solvedCells(bits, ring) : blankCells(w, ring);
        return { head: listHead(labels, list, k), cells, current: k === g.row };
      });
      const flip = { head: list?.diagHead ?? "", cells: diagonal ? record(round.want) : blankCells(w), current: diagonal };
      return [...rows, flip];
    })
    .exhaustive();
}
