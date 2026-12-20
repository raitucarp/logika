import { chunk, constant, includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { Cell, Row } from "./board";
import type { BoardMode } from "./board-mode";
import type { SessionState } from "./state";
import { fill, orderVariables } from "./text";
import type { Labels, Specification, OrderSpecification } from "./types";
import { createLedgerParts } from "./ledger-parts";

const otherwiseTone = () => "line" as const;

/**
 * The rows of the two boards. On wide screens both boards show in full. On
 * tall ones they become sheets under the sea, one at a time: the ledger in
 * pages of at most `pageRows` rows, then the orders; a tab button on each
 * sheet turns to the next. Each task opens on its own sheet (the orders
 * while sailing, else the ledger's first page).
 */
export function createRows(specification: Specification, labels: Labels, mode: BoardMode) {
  const {
    noteLoop,
    noteLane,
    noteVertices,
    ledgerHead,
    ledgerRule,
    noteRule,
    writeHead,
    noteCard,
    submit,
    noteSubmit,
    tabOrders,
    tabPage,
    tabLedger,
    noteTab,
    ordersHead,
    orderReported,
    orderDone,
    orderLine,
    noteOrder,
    reportButton,
    noteReport,
  } = labels;
  const { harbours, lanes, chart, write, orders } = specification;
  const ids = map(harbours, "id");
  const { ledgerParts } = createLedgerParts({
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
  });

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
    const whenCountAboveTwo = () => fill(tabPage, { k: next + 1, n: count - 1 });
    const text = match(count)
      .when(constant(next === count - 1), constant(tabOrders))
      .when(constant(count > 2), whenCountAboveTwo)
      .otherwise(constant(tabLedger));
    return [{ text, tone: "button", data: { tab: next, note: noteTab } }];
  };

  const ledgerRows = (state: SessionState): Row[] => {
    const { head, body, foot } = ledgerParts(state);
    const pages = pagesOf(body);
    const page = pages[Math.min(sheetOf(state), pages.length - 1)] ?? [];
    const top: Row = [{ text: head, tone: "head" }, ...(foot ? [] : tab(state))];
    return [top, ...page, ...(foot ? [[foot, ...tab(state)]] : [])];
  };

  const orderRows = (state: SessionState): Row[] => {
    const createOrderRows = (order: OrderSpecification, index: number): Row => {
      const { unreachable } = order;
      const isDone = includes(state.voyage.done, index);
      const whenDoneText = () => (unreachable ? orderReported : orderDone);
      const text = fill(
        match(isDone).returnType<string>().when(constant(isDone), whenDoneText).otherwise(constant(orderLine)),
        orderVariables(labels, order)
      );
      const whenDoneTone = () => (unreachable ? "muted" : "done");
      const line = {
        text,
        tone: match(isDone).when(constant(isDone), whenDoneTone).otherwise(otherwiseTone),
        data: { note: fill(noteOrder, orderVariables(labels, order)) },
      } as const;
      const report = { text: reportButton, tone: "bad", data: { report: index, note: noteReport } } as const;
      return !isDone && state.phase === "voyage" && !state.isDone ? [line, report] : [line];
    };
    return [[{ text: ordersHead, tone: "head" }, ...tab(state)], ...map(orders, createOrderRows)];
  };

  /** Which board shows (on wide screens both). */
  const shown = (state: SessionState) => {
    const isOnOrders = sheetOf(state) === sheetCount(state) - 1;
    return { isLedger: !mode.isTall || !isOnOrders, isOrders: !mode.isTall || isOnOrders };
  };

  return { ledgerRows, orderRows, shown, sheetCount };
}
