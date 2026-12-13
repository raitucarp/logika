import { chunk, filter, includes, isEqual, map } from "lodash-es";
import { P, match } from "ts-pattern";
import type { Cell, Row } from "./board";
import { blockOf, closedOn, hasPair, seasonOf, waitingOn } from "./rules";
import type { LaneDraw } from "./lanes";
import type { Scene } from "./scene";
import type { BoardName, SessionState } from "./state";
import { fill, orderVars, pairText, vLines } from "./text";
import type { Labels, Pair, Spec } from "./types";

/**
 * Keeps the diorama in step with the session state: the lanes on the chart,
 * the ledger board (E to draw, the page to correct, or the reference), the
 * order board with its report buttons (on tall screens one board at a
 * time, with a tab to the other), the cargo aboard, the V flags, the
 * selected harbour and the hover marker with its sign.
 */
export function createView(spec: Spec, labels: Labels, scene: Scene) {
  const ids = map(spec.harbours, "id");
  const seen = { cargo: [] as string[] };
  const pv = (p: Pair) => ({ a: p[0], b: p[1], p: pairText(p) });
  const laneNote = (p: Pair) => fill(p[0] === p[1] ? labels.noteLoop : labels.noteLane, pv(p));

  const laneDraws = (state: SessionState): LaneDraw[] => {
    const day = state.voyage.day;
    const shown = state.phase === "chart" ? state.charted : filter(spec.lanes, (p) => !closedOn(spec, p, day));
    return map(shown, (pair): LaneDraw => {
      const s = seasonOf(spec, pair);
      const look = waitingOn(spec, pair, day) ? "ghost" : s ? "season" : "plain";
      const sign = match({ closes: s?.closes, opens: s?.opens })
        .with({ closes: P.number }, ({ closes: d }) => ({ text: fill(labels.tagCloses, { d }), note: fill(labels.noteCloses, { ...pv(pair), d }) }))
        .with({ opens: P.number }, ({ opens: d }) => ({ text: fill(labels.tagOpens, { d }), note: fill(labels.noteOpens, { ...pv(pair), d }) }))
        .otherwise(() => undefined);
      return { pair, look, sign };
    });
  };

  /** Long lists sit two (three on tall screens, at most `most`) to a row so the panel stays short. */
  const pack = (cells: Cell[], most = Infinity): Row[] => (cells.length > 5 ? chunk(cells, Math.min(most, scene.mode.perRow)) : map(cells, (c) => [c]));
  /** Board shown on tall screens: the one picked with a tab in this task, else the task's own. */
  const shownBoard = (state: SessionState): BoardName =>
    state.tab?.phase === state.phase ? state.tab.board : state.phase === "voyage" ? "orders" : "ledger";
  const tabTo = (board: BoardName): Cell[] =>
    scene.mode.tall ? [{ text: board === "orders" ? labels.tabOrders : labels.tabLedger, tone: "button", data: { tab: board, note: labels.noteTab } }] : [];
  const vRows = (list: string[]): Row[] => map(vLines(labels, list), (text): Row => [{ text, tone: "line", data: { note: labels.noteV } }]);

  const ledgerRows = (state: SessionState): Row[] =>
    match(state.phase)
      .with("chart", () => [
        [{ text: labels.ledgerHead, tone: "head" as const }, ...tabTo("orders")],
        ...vRows(ids),
        ...(spec.chart?.rule
          ? [[{ text: fill(labels.ledgerRule, { rule: spec.chart.rule }), tone: "line" as const, data: { note: labels.noteRule } }]]
          : pack(map(spec.lanes, (p): Cell => ({ text: pairText(p), tone: hasPair(state.charted, p) ? "done" : "line", data: { note: laneNote(p) } })))),
      ])
      .with("write", () => [
        [{ text: labels.writeHead, tone: "head" as const }],
        ...vRows(state.vDraft),
        ...pack(
          map(spec.write?.cards ?? [], (p, i): Cell => ({
            text: `${state.ticks[i] ? "☑" : "☐"} ${pairText(p)}`,
            tone: state.flagged === i ? "bad" : state.ticks[i] ? "done" : "line",
            data: { card: i, note: fill(labels.noteCard, pv(p)) },
          })),
          2
        ),
        [{ text: labels.submit, tone: "button" as const, data: { submit: true, note: labels.noteSubmit } }, ...tabTo("orders")],
      ])
      .with("voyage", () => [
        [{ text: labels.ledgerHead, tone: "head" as const }, ...tabTo("orders")],
        ...vRows(ids),
        ...pack(map(spec.lanes, (p): Cell => ({ text: pairText(p), tone: closedOn(spec, p, state.voyage.day) ? "muted" : "line", data: { note: laneNote(p) } }))),
      ])
      .exhaustive();

  const orderRows = (state: SessionState): Row[] => [
    [{ text: labels.ordersHead, tone: "head" }, ...tabTo("ledger")],
    ...map(spec.orders, (o, i): Row => {
      const done = includes(state.voyage.done, i);
      const text = fill(done ? (o.unreachable ? labels.orderReported : labels.orderDone) : labels.orderLine, orderVars(labels, o));
      const line = { text, tone: done ? (o.unreachable ? "muted" : "done") : "line", data: { note: fill(labels.noteOrder, orderVars(labels, o)) } } as const;
      const report = { text: labels.reportButton, tone: "bad", data: { report: i, note: labels.noteReport } } as const;
      return !done && state.phase === "voyage" && !state.done ? [line, report] : [line];
    }),
  ];

  const syncHover = (state: SessionState) => {
    const id = state.hover?.harbour ?? null;
    const at = state.hover && !state.done ? (id ? scene.anchorOf(id) : null) : null;
    scene.hover.visible = !!at;
    if (at) scene.hover.position.set(at.x, 0.1, at.z);
    const v = state.voyage;
    const tag = !id || state.done || state.busy
      ? null
      : match(state.phase)
          .with("voyage", () => {
            const open = blockOf(spec, v.at, id, v.day) === null;
            return { text: open ? (id === v.at ? labels.hoverLoop : labels.hoverSail) : labels.hoverNoLane, good: open };
          })
          .with("chart", () => ({ text: state.from ? fill(labels.hoverTo, { a: state.from, b: id }) : fill(labels.hoverFrom, { a: id }), good: true }))
          .with("write", () => null)
          .exhaustive();
    scene.setHoverTag(tag ? id : null, tag?.text ?? "", tag?.good ?? true);
  };

  const sync = (state: SessionState) => {
    scene.harbours.forEach((h, id) => {
      h.setSelected(state.from === id && !state.done);
      h.setV(state.phase === "write" ? (includes(state.vDraft, id) ? "in" : "out") : "hide");
    });
    scene.lanes.sync(laneDraws(state));
    scene.ledger.sync(ledgerRows(state));
    scene.orders.sync(orderRows(state));
    const shown = scene.mode.tall ? shownBoard(state) : null;
    scene.ledger.setShown(shown !== "orders");
    scene.orders.setShown(shown !== "ledger");
    if (!isEqual(seen.cargo, state.voyage.cargo)) {
      seen.cargo = [...state.voyage.cargo];
      scene.ship.setCargo(state.voyage.cargo);
    }
    syncHover(state);
  };

  return { sync };
}

export type View = ReturnType<typeof createView>;
