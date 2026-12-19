import { chunk, includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { Cell, Row } from "./board";
import { closedOn, hasPair } from "./rules";
import type { BoardMode } from "./scene";
import type { SessionState } from "./state";
import { fill, orderVars, pairText, vLines } from "./text";
import type { Labels, Pair, Spec } from "./types";

/**
 * The rows of the two boards. On wide screens both boards show in full. On
 * tall ones they become sheets under the sea, one at a time: the ledger in
 * pages of at most `pageRows` rows, then the orders; a tab button on each
 * sheet turns to the next. Each task opens on its own sheet (the orders
 * while sailing, else the ledger's first page).
 */
export function createRows(spec: Spec, labels: Labels, mode: BoardMode) {
  const { noteLoop, noteLane, noteV, ledgerHead, ledgerRule, noteRule, writeHead, noteCard, submit, noteSubmit, tabOrders, tabPage, tabLedger, noteTab, ordersHead, orderReported, orderDone, orderLine, noteOrder, reportButton, noteReport } = labels;
  const { harbours, lanes, chart, write, orders } = spec;
  const ids = map(harbours, "id");
  const pv = (pair: Pair) => ({ a: pair[0], b: pair[1], p: pairText(pair) });
  const laneNote = (pair: Pair) => fill(pair[0] === pair[1] ? noteLoop : noteLane, pv(pair));

  /** Long lists sit two (three on tall screens, at most `most`) to a row so the panel stays short. */
  const pack = (cells: Cell[], most = Infinity): Row[] => (cells.length > 5 ? chunk(cells, Math.min(most, mode.perRow)) : map(cells, (cell) => [cell]));
  const vRows = (list: string[]): Row[] => map(vLines(labels, list), (text): Row => [{ text, tone: "line", data: { note: noteV } }]);
  const laneRows = (state: SessionState) =>
    pack(map(lanes, (pair): Cell => ({ text: pairText(pair), tone: closedOn(spec, pair, state.voyage.day) ? "muted" : "line", data: { note: laneNote(pair) } })));

  /** The ledger without its tab: head row, body rows (paged on tall screens) and the foot row of the copying task. */
  const ledgerParts = (state: SessionState) =>
    match(state.phase)
      .with("chart", () => ({
        head: ledgerHead,
        body: [
          ...vRows(ids),
          ...(chart?.rule
            ? [[{ text: fill(ledgerRule, { rule: chart.rule }), tone: "line" as const, data: { note: noteRule } }]]
            : pack(map(lanes, (pair): Cell => ({ text: pairText(pair), tone: hasPair(state.charted, pair) ? "done" : "line", data: { note: laneNote(pair) } })))),
        ],
        foot: null,
      }))
      .with("write", () => ({
        head: writeHead,
        body: [
          ...vRows(state.vDraft),
          ...pack(
            map(write?.cards ?? [], (pair, index): Cell => {
              const isTicked = state.ticks[index];
              const tickedTone = isTicked ? "done" : "line";
              return {
                text: `${isTicked ? "☑" : "☐"} ${pairText(pair)}`,
                tone: state.flagged === index ? "bad" : tickedTone,
                data: { card: index, note: fill(noteCard, pv(pair)) },
              };
            }),
            2
          ),
        ],
        foot: { text: submit, tone: "button", data: { submit: true, note: noteSubmit } } satisfies Cell,
      }))
      .with("voyage", () => ({ head: ledgerHead, body: [...vRows(ids), ...laneRows(state)], foot: null }))
      .exhaustive();

  const pagesOf = (body: Row[]) => (mode.isTall && body.length ? chunk(body, mode.pageRows) : [body]);

  /** How many sheets a tall screen turns through in this state (ledger pages, then the orders). */
  const sheetCount = (state: SessionState) => pagesOf(ledgerParts(state).body).length + 1;

  /** The sheet shown now; the last one is the order board. */
  const sheetOf = (state: SessionState) => {
    const last = sheetCount(state) - 1;
    const { tab, phase } = state;
    if (tab?.phase === phase) return Math.min(tab.sheet, last);
    return phase === "voyage" ? last : 0;
  };

  /** The button that turns to the next sheet (none on wide screens). */
  const tab = (state: SessionState): Cell[] => {
    if (!mode.isTall) return [];
    const count = sheetCount(state);
    const next = (sheetOf(state) + 1) % count;
    const text = match(count)
      .when(() => next === count - 1, () => tabOrders)
      .when(() => count > 2, () => fill(tabPage, { k: next + 1, n: count - 1 }))
      .otherwise(() => tabLedger);
    return [{ text, tone: "button", data: { tab: next, note: noteTab } }];
  };

  const ledgerRows = (state: SessionState): Row[] => {
    const { head, body, foot } = ledgerParts(state);
    const pages = pagesOf(body);
    const page = pages[Math.min(sheetOf(state), pages.length - 1)] ?? [];
    const top: Row = [{ text: head, tone: "head" }, ...(foot ? [] : tab(state))];
    return [top, ...page, ...(foot ? [[foot, ...tab(state)]] : [])];
  };

  const orderRows = (state: SessionState): Row[] => [
    [{ text: ordersHead, tone: "head" }, ...tab(state)],
    ...map(orders, (order, index): Row => {
      const { unreachable } = order;
      const isDone = includes(state.voyage.done, index);
      const text = fill(match(isDone)
        .returnType<string>()
        .when(() => isDone, () => unreachable ? orderReported : orderDone)
        .otherwise(() => orderLine), orderVars(labels, order));
      const line = { text, tone: match(isDone)
        .when(() => isDone, () => unreachable ? "muted" : "done")
        .otherwise(() => "line" as const), data: { note: fill(noteOrder, orderVars(labels, order)) } } as const;
      const report = { text: reportButton, tone: "bad", data: { report: index, note: noteReport } } as const;
      return !isDone && state.phase === "voyage" && !state.isDone ? [line, report] : [line];
    }),
  ];

  /** Which board shows (on wide screens both). */
  const shown = (state: SessionState) => {
    const isOnOrders = sheetOf(state) === sheetCount(state) - 1;
    return { isLedger: !mode.isTall || !isOnOrders, isOrders: !mode.isTall || isOnOrders };
  };

  return { ledgerRows, orderRows, shown, sheetCount };
}
