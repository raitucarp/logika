import { chunk, map } from "lodash-es";
import { match } from "ts-pattern";
import type { Cell, Row } from "./board";
import { closedOn, hasPair } from "./rules";
import type { BoardMode } from "./board-mode";
import type { SessionState } from "./state";
import { fill, pairText, vertexLines } from "./text";
import type { Labels, Pair, Specification } from "./types";

export interface LedgerPartsContext {
  noteLoop: Labels["noteLoop"];
  noteLane: Labels["noteLane"];
  mode: BoardMode;
  noteVertices: Labels["noteVertices"];
  labels: Labels;
  specification: Specification;
  lanes: Specification["lanes"];
  ledgerHead: Labels["ledgerHead"];
  ids: string[];
  chart: Specification["chart"];
  ledgerRule: Labels["ledgerRule"];
  noteRule: Labels["noteRule"];
  noteCard: Labels["noteCard"];
  writeHead: Labels["writeHead"];
  write: Specification["write"];
  submit: Labels["submit"];
  noteSubmit: Labels["noteSubmit"];
}

export const createLedgerParts = ({
  noteLoop,
  noteLane,
  mode,
  noteVertices,
  labels,
  specification,
  lanes,
  ledgerHead,
  ids,
  chart,
  ledgerRule,
  noteRule,
  noteCard,
  writeHead,
  write,
  submit,
  noteSubmit,
}: LedgerPartsContext) => {
  const pairVariables = (pair: Pair) => ({ a: pair[0], b: pair[1], p: pairText(pair) });

  const laneNote = (pair: Pair) => fill(pair[0] === pair[1] ? noteLoop : noteLane, pairVariables(pair));

  /** Long lists sit two (three on tall screens, at most `most`) to a row so the panel stays short. */
  const pack = (cells: Cell[], most = Infinity): Row[] => {
    const createSingleCellRow = (cell: Cell) => [cell];
    return cells.length > 5 ? chunk(cells, Math.min(most, mode.perRow)) : map(cells, createSingleCellRow);
  };

  const vertexRows = (list: string[]): Row[] => {
    const createVertexRow = (text: string): Row => [{ text, tone: "line", data: { note: noteVertices } }];
    return map(vertexLines(labels, list), createVertexRow);
  };

  const laneRows = (state: SessionState) => {
    const createLaneCell = (pair: Pair): Cell => ({
      text: pairText(pair),
      tone: closedOn(specification, pair, state.voyage.day) ? "muted" : "line",
      data: { note: laneNote(pair) },
    });
    return pack(map(lanes, createLaneCell));
  };

  /** The ledger without its tab: head row, body rows (paged on tall screens) and the foot row of the copying task. */
  const ledgerParts = (state: SessionState) => {
    const whenChart = () => {
      const createChartedCell = (pair: Pair): Cell => ({
        text: pairText(pair),
        tone: hasPair(state.charted, pair) ? "done" : "line",
        data: { note: laneNote(pair) },
      });
      return {
        head: ledgerHead,
        body: [
          ...vertexRows(ids),
          ...(chart?.rule
            ? [[{ text: fill(ledgerRule, { rule: chart.rule }), tone: "line" as const, data: { note: noteRule } }]]
            : pack(map(lanes, createChartedCell))),
        ],
        foot: null,
      };
    };
    const whenWrite = () => {
      const createCardCell = (pair: Pair, index: number): Cell => {
        const isTicked = state.ticks[index];
        const tickedTone = isTicked ? "done" : "line";
        return {
          text: `${isTicked ? "☑" : "☐"} ${pairText(pair)}`,
          tone: state.flagged === index ? "bad" : tickedTone,
          data: { card: index, note: fill(noteCard, pairVariables(pair)) },
        };
      };
      return {
        head: writeHead,
        body: [...vertexRows(state.vertexDraft), ...pack(map(write?.cards ?? [], createCardCell), 2)],
        foot: { text: submit, tone: "button", data: { submit: true, note: noteSubmit } } satisfies Cell,
      };
    };
    const whenVoyage = () => ({ head: ledgerHead, body: [...vertexRows(ids), ...laneRows(state)], foot: null });
    return match(state.phase).with("chart", whenChart).with("write", whenWrite).with("voyage", whenVoyage).exhaustive();
  };

  return { ledgerParts };
};
