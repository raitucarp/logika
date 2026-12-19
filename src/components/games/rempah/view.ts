import { filter, includes, isEqual, map } from "lodash-es";
import { P, match } from "ts-pattern";
import { blockOf, closedOn, seasonOf, waitingOn } from "./rules";
import { createRows } from "./rows";
import type { LaneDraw } from "./lanes";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { fill, pairText } from "./text";
import type { Labels, Pair, Spec } from "./types";

interface SeenState {
  cargo: string[];
}

/**
 * Keeps the diorama in step with the session state: the lanes on the chart,
 * the ledger board (E to draw, the page to correct, or the reference), the
 * order board with its report buttons (see `rows.ts`), the cargo aboard, the V flags, the
 * selected harbour and the hover marker with its sign.
 */
export function createView(spec: Spec, labels: Labels, scene: Scene) {
  const { mode, anchorOf, setHoverTag, harbours, lanes, ledger, orders, ship } = scene;
  const { tagCloses, noteCloses, tagOpens, noteOpens, hoverLoop, hoverSail, hoverNoLane, hoverTo, hoverFrom } = labels;
  const rows = createRows(spec, labels, mode);
  const seen: SeenState = { cargo: [] };
  const pv = (pair: Pair) => ({ a: pair[0], b: pair[1], p: pairText(pair) });

  const laneDraws = (state: SessionState): LaneDraw[] => {
    const { day } = state.voyage;
    const shown = state.phase === "chart" ? state.charted : filter(spec.lanes, (pair) => !closedOn(spec, pair, day));
    return map(shown, (pair): LaneDraw => {
      const season = seasonOf(spec, pair);
      const look = match(spec)
        .when(() => waitingOn(spec, pair, day), () => "ghost" as const)
        .when(() => season, () => "season" as const)
        .otherwise(() => "plain" as const);
      const sign = match({ closes: season?.closes, opens: season?.opens })
        .with({ closes: P.number }, ({ closes: d }) => ({ text: fill(tagCloses, { d }), note: fill(noteCloses, { ...pv(pair), d }) }))
        .with({ opens: P.number }, ({ opens: d }) => ({ text: fill(tagOpens, { d }), note: fill(noteOpens, { ...pv(pair), d }) }))
        .otherwise(() => undefined);
      return { pair, look, sign };
    });
  };

  const syncHover = (state: SessionState) => {
    const id = state.hover?.harbour ?? null;
    const at = match(state)
      .when(() => state.hover && !state.isDone, () => id ? anchorOf(id) : null)
      .otherwise(() => null);
    scene.hover.visible = !!at;
    if (at) scene.hover.position.set(at.x, 0.1, at.z);
    const { voyage } = state;
    const tag = !id || state.isDone || state.isBusy
      ? null
      : match(state.phase)
          .with("voyage", () => {
            const isOpen = blockOf(spec, voyage.at, id, voyage.day) === null;
            return { text: match(isOpen)
              .when(() => isOpen, () => id === voyage.at ? hoverLoop : hoverSail)
              .otherwise(() => hoverNoLane), isGood: isOpen };
          })
          .with("chart", () => ({ text: state.from ? fill(hoverTo, { a: state.from, b: id }) : fill(hoverFrom, { a: id }), isGood: true }))
          .with("write", () => null)
          .exhaustive();
    setHoverTag(tag ? id : null, tag?.text ?? "", tag?.isGood ?? true);
  };

  const sync = (state: SessionState) => {
    harbours.forEach(({ setSelected, setV }, id) => {
      setSelected(state.from === id && !state.isDone);
      setV(match(state.phase)
        .with("write", () => includes(state.vDraft, id) ? "in" : "out")
        .otherwise(() => "hide" as const));
    });
    lanes.sync(laneDraws(state));
    ledger.sync(rows.ledgerRows(state));
    orders.sync(rows.orderRows(state));
    const shown = rows.shown(state);
    ledger.setShown(shown.isLedger);
    orders.setShown(shown.isOrders);
    if (!isEqual(seen.cargo, state.voyage.cargo)) {
      seen.cargo = [...state.voyage.cargo];
      ship.setCargo(state.voyage.cargo);
    }
    syncHover(state);
  };

  return { sync, sheetCount: rows.sheetCount };
}

export type View = ReturnType<typeof createView>;
