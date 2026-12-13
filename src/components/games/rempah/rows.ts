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
  const ids = map(spec.harbours, "id");
  const pv = (p: Pair) => ({ a: p[0], b: p[1], p: pairText(p) });
  const laneNote = (p: Pair) => fill(p[0] === p[1] ? labels.noteLoop : labels.noteLane, pv(p));

  /** Long lists sit two (three on tall screens, at most `most`) to a row so the panel stays short. */
  const pack = (cells: Cell[], most = Infinity): Row[] => (cells.length > 5 ? chunk(cells, Math.min(most, mode.perRow)) : map(cells, (c) => [c]));
  const vRows = (list: string[]): Row[] => map(vLines(labels, list), (text): Row => [{ text, tone: "line", data: { note: labels.noteV } }]);
  const laneRows = (state: SessionState) =>
    pack(map(spec.lanes, (p): Cell => ({ text: pairText(p), tone: closedOn(spec, p, state.voyage.day) ? "muted" : "line", data: { note: laneNote(p) } })));

  /** The ledger without its tab: head row, body rows (paged on tall screens) and the foot row of the copying task. */
  const ledgerParts = (state: SessionState) =>
    match(state.phase)
      .with("chart", () => ({
        head: labels.ledgerHead,
        body: [
          ...vRows(ids),
          ...(spec.chart?.rule
            ? [[{ text: fill(labels.ledgerRule, { rule: spec.chart.rule }), tone: "line" as const, data: { note: labels.noteRule } }]]
            : pack(map(spec.lanes, (p): Cell => ({ text: pairText(p), tone: hasPair(state.charted, p) ? "done" : "line", data: { note: laneNote(p) } })))),
        ],
        foot: null as Cell | null,
      }))
      .with("write", () => ({
        head: labels.writeHead,
        body: [
          ...vRows(state.vDraft),
          ...pack(
            map(spec.write?.cards ?? [], (p, i): Cell => ({
              text: `${state.ticks[i] ? "☑" : "☐"} ${pairText(p)}`,
              tone: state.flagged === i ? "bad" : state.ticks[i] ? "done" : "line",
              data: { card: i, note: fill(labels.noteCard, pv(p)) },
            })),
            2
          ),
        ],
        foot: { text: labels.submit, tone: "button", data: { submit: true, note: labels.noteSubmit } } as Cell,
      }))
      .with("voyage", () => ({ head: labels.ledgerHead, body: [...vRows(ids), ...laneRows(state)], foot: null as Cell | null }))
      .exhaustive();

  const pagesOf = (body: Row[]) => (mode.tall && body.length ? chunk(body, mode.pageRows) : [body]);

  /** How many sheets a tall screen turns through in this state (ledger pages, then the orders). */
  const sheetCount = (state: SessionState) => pagesOf(ledgerParts(state).body).length + 1;

  /** The sheet shown now; the last one is the order board. */
  const sheetOf = (state: SessionState) => {
    const last = sheetCount(state) - 1;
    return state.tab?.phase === state.phase ? Math.min(state.tab.sheet, last) : state.phase === "voyage" ? last : 0;
  };

  /** The button that turns to the next sheet (none on wide screens). */
  const tab = (state: SessionState): Cell[] => {
    if (!mode.tall) return [];
    const count = sheetCount(state);
    const next = (sheetOf(state) + 1) % count;
    const text = next === count - 1 ? labels.tabOrders : count > 2 ? fill(labels.tabPage, { k: next + 1, n: count - 1 }) : labels.tabLedger;
    return [{ text, tone: "button", data: { tab: next, note: labels.noteTab } }];
  };

  const ledgerRows = (state: SessionState): Row[] => {
    const { head, body, foot } = ledgerParts(state);
    const pages = pagesOf(body);
    const page = pages[Math.min(sheetOf(state), pages.length - 1)] ?? [];
    const top: Row = [{ text: head, tone: "head" }, ...(foot ? [] : tab(state))];
    return [top, ...page, ...(foot ? [[foot, ...tab(state)]] : [])];
  };

  const orderRows = (state: SessionState): Row[] => [
    [{ text: labels.ordersHead, tone: "head" }, ...tab(state)],
    ...map(spec.orders, (o, i): Row => {
      const done = includes(state.voyage.done, i);
      const text = fill(done ? (o.unreachable ? labels.orderReported : labels.orderDone) : labels.orderLine, orderVars(labels, o));
      const line = { text, tone: done ? (o.unreachable ? "muted" : "done") : "line", data: { note: fill(labels.noteOrder, orderVars(labels, o)) } } as const;
      const report = { text: labels.reportButton, tone: "bad", data: { report: i, note: labels.noteReport } } as const;
      return !done && state.phase === "voyage" && !state.done ? [line, report] : [line];
    }),
  ];

  /** Which board shows (on wide screens both). */
  const shown = (state: SessionState) => {
    const onOrders = sheetOf(state) === sheetCount(state) - 1;
    return { ledger: !mode.tall || !onOrders, orders: !mode.tall || onOrders };
  };

  return { ledgerRows, orderRows, shown, sheetCount };
}
