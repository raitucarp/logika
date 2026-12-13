import { filter, includes, isEqual, map } from "lodash-es";
import { P, match } from "ts-pattern";
import { blockOf, closedOn, seasonOf, waitingOn } from "./rules";
import { createRows } from "./rows";
import type { LaneDraw } from "./lanes";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { fill, pairText } from "./text";
import type { Labels, Pair, Spec } from "./types";

/**
 * Keeps the diorama in step with the session state: the lanes on the chart,
 * the ledger board (E to draw, the page to correct, or the reference), the
 * order board with its report buttons (see `rows.ts`), the cargo aboard, the V flags, the
 * selected harbour and the hover marker with its sign.
 */
export function createView(spec: Spec, labels: Labels, scene: Scene) {
  const rows = createRows(spec, labels, scene.mode);
  const seen = { cargo: [] as string[] };
  const pv = (p: Pair) => ({ a: p[0], b: p[1], p: pairText(p) });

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
    scene.ledger.sync(rows.ledgerRows(state));
    scene.orders.sync(rows.orderRows(state));
    const shown = rows.shown(state);
    scene.ledger.setShown(shown.ledger);
    scene.orders.setShown(shown.orders);
    if (!isEqual(seen.cargo, state.voyage.cargo)) {
      seen.cargo = [...state.voyage.cargo];
      scene.ship.setCargo(state.voyage.cargo);
    }
    syncHover(state);
  };

  return { sync, sheetCount: rows.sheetCount };
}

export type View = ReturnType<typeof createView>;
