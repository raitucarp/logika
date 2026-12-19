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
  readonly text: string;
  readonly look: Look;
  /** A diagonal cell (row k, place k) of a list. */
  readonly hasRing: boolean;
}

export interface RowView {
  readonly head: string;
  readonly cells: CellView[];
  /** The row being fired now. */
  readonly isCurrent: boolean;
}

/** The volley in play: what fired, what is judged, and whether it is already clean. */
export interface Live {
  readonly fired: boolean[];
  readonly judged: boolean[];
  readonly isSolved: boolean;
}

const solvedCells = (bits: boolean[], ring = -1): CellView[] =>
  map(bits, (isOtherTrue, index) => ({ text: isOtherTrue ? "1" : "0", look: isOtherTrue ? "on" : "off", hasRing: index === ring }));

const blankCells = (width: number, ring = -1): CellView[] => times(width, (index) => ({ text: "", look: "blank", hasRing: index === ring }));

/** A row as it is being fired: fired cannons read 1, judged silent ones 0; mistakes show as "bad". */
const liveCells = (want: boolean[], live: Live, ring = -1): CellView[] =>
  map(want, (isOtherTrue, index): CellView => {
    const at = { hasRing: index === ring };
    if (live.fired[index]) return { text: "1", look: isOtherTrue ? "on" : "bad", ...at };
    if (live.judged[index]) return { text: "0", look: isOtherTrue ? "bad" : "off", ...at };
    return { text: "", look: "blank", ...at };
  });

export function gridRows(expanded: Expanded, labels: Labels, width: number, start: number, at: number, live: Live): RowView[] {
  const { headRecord, headSent } = labels;
  const { rounds, lists } = expanded;
  const gi = gridRoundOf(rounds, at);
  const round = rounds[gi];
  if (!round || round.kind !== "salvo") return [];
  const isPlaying = gi === at && !live.isSolved;
  const record = (bits: boolean[], ring = -1) => (isPlaying ? liveCells(bits, live, ring) : solvedCells(bits, ring));
  return match(round.grid)
    .with({ mode: "satu" }, () => [{ head: headRecord, cells: record(round.want), isCurrent: true }])
    .with({ mode: "pola" }, ({ rule }) => [
      { head: headSent, cells: solvedCells(ruleBits(rule, width, start)), isCurrent: false },
      { head: headRecord, cells: record(round.want), isCurrent: true },
    ])
    .with({ mode: "daftar" }, (g) => {
      const { row } = g;
      const list = lists[g.list];
      const isDiagonal = row === null;
      const rows = map(list?.rows ?? [], ({ rule }, index): RowView => {
        const bits = ruleBits(rule, width, start);
        const ring = isDiagonal ? index : -1;
        const cells = match(index)
          .when(() => index === row, () => record(bits))
          .when(() => isDiagonal || index < (row ?? 0), () => solvedCells(bits, ring))
          .otherwise(() => blankCells(width, ring));
        return { head: listHead(labels, list, index), cells, isCurrent: index === row };
      });
      const flip = { head: list?.diagHead ?? "", cells: isDiagonal ? record(round.want) : blankCells(width), isCurrent: isDiagonal };
      return [...rows, flip];
    })
    .exhaustive();
}
