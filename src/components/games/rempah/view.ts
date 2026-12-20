import { constant, filter, includes, isEqual, map } from "lodash-es";
import { P, match } from "ts-pattern";
import { blockOf, closedOn, seasonOf, waitingOn } from "./rules";
import { createRows } from "./rows";
import type { LaneDraw } from "./lanes";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { fill, pairText } from "./text";
import type { Labels, Pair, Specification } from "./types";
import type { HarbourView } from "./harbour-parts";

interface WhenWithClosesInput {
  closes: number;
}

interface WhenWithOpensInput {
  opens: number;
}

interface SeenState {
  cargo: string[];
}

const whenWaiting = () => "ghost" as const;
const whenHasSeason = () => "season" as const;
const otherwiseLook = () => "plain" as const;
const otherwiseHidden = () => "hide" as const;

/**
 * Keeps the diorama in step with the session state: the lanes on the chart,
 * the ledger board (E to draw, the page to correct, or the reference), the
 * order board with its report buttons (see `rows.ts`), the cargo aboard, the V flags, the
 * selected harbour and the hover marker with its sign.
 */
export function createView(specification: Specification, labels: Labels, scene: Scene) {
  const { mode, anchorOf, setHoverTag, harbours, lanes, ledger, orders, ship } = scene;
  const { tagCloses, noteCloses, tagOpens, noteOpens, hoverLoop, hoverSail, hoverNoLane, hoverTo, hoverFrom } = labels;
  const rows = createRows(specification, labels, mode);
  const seen: SeenState = { cargo: [] };
  const pairVariables = (pair: Pair) => ({ a: pair[0], b: pair[1], p: pairText(pair) });

  const laneDraws = (state: SessionState): LaneDraw[] => {
    const { day } = state.voyage;
    const isOpenLane = (pair: Pair) => !closedOn(specification, pair, day);
    const shown = state.phase === "chart" ? state.charted : filter(specification.lanes, isOpenLane);
    const createLaneDraw = (pair: Pair): LaneDraw => {
      const season = seasonOf(specification, pair);
      const isWaitingLane = () => waitingOn(specification, pair, day);
      const look = match(specification)
        .when(isWaitingLane, whenWaiting)
        .when(constant(season), whenHasSeason)
        .otherwise(otherwiseLook);
      const whenWithCloses = ({ closes: closingDay }: WhenWithClosesInput) => ({
        text: fill(tagCloses, { d: closingDay }),
        note: fill(noteCloses, { ...pairVariables(pair), d: closingDay }),
      });
      const whenWithOpens = ({ opens: openingDay }: WhenWithOpensInput) => ({
        text: fill(tagOpens, { d: openingDay }),
        note: fill(noteOpens, { ...pairVariables(pair), d: openingDay }),
      });
      const sign = match({ closes: season?.closes, opens: season?.opens })
        .with({ closes: P.number }, whenWithCloses)
        .with({ opens: P.number }, whenWithOpens)
        .otherwise(constant(undefined));
      return { pair, look, sign };
    };
    return map(shown, createLaneDraw);
  };

  /** What the tag over the pointed harbour says, and whether a trip there is allowed. */
  const hoverTagOf = ({ phase, voyage, from }: SessionState, id: string) => {
    const whenVoyage = () => {
      const isOpen = blockOf(specification, voyage.at, id, voyage.day) === null;
      const openLine = id === voyage.at ? hoverLoop : hoverSail;
      return { text: isOpen ? openLine : hoverNoLane, isGood: isOpen };
    };
    const whenChart = () => ({
      text: from ? fill(hoverTo, { a: from, b: id }) : fill(hoverFrom, { a: id }),
      isGood: true,
    });
    return match(phase).with("voyage", whenVoyage).with("chart", whenChart).with("write", constant(null)).exhaustive();
  };

  const synchronizeHover = (state: SessionState) => {
    const id = state.hover?.harbour ?? null;
    const whenHarbourHovered = () => (id ? anchorOf(id) : null);
    const at = match(state)
      .when(constant(state.hover && !state.isDone), whenHarbourHovered)
      .otherwise(constant(null));
    scene.hover.visible = !!at;
    if (at) scene.hover.position.set(at.x, 0.1, at.z);
    const tag = !id || state.isDone || state.isBusy ? null : hoverTagOf(state, id);
    setHoverTag(tag ? id : null, tag?.text ?? "", tag?.isGood ?? true);
  };

  const synchronize = (state: SessionState) => {
    const markHarbour = ({ setSelected, setVertexFlag }: HarbourView, id: string) => {
      setSelected(state.from === id && !state.isDone);
      const whenWrite = () => (includes(state.vertexDraft, id) ? "in" : "out");
      setVertexFlag(match(state.phase).with("write", whenWrite).otherwise(otherwiseHidden));
    };
    harbours.forEach(markHarbour);
    lanes.synchronize(laneDraws(state));
    ledger.synchronize(rows.ledgerRows(state));
    orders.synchronize(rows.orderRows(state));
    const shown = rows.shown(state);
    ledger.setShown(shown.isLedger);
    orders.setShown(shown.isOrders);
    if (!isEqual(seen.cargo, state.voyage.cargo)) {
      seen.cargo = [...state.voyage.cargo];
      ship.setCargo(state.voyage.cargo);
    }
    synchronizeHover(state);
  };

  return { synchronize, sheetCount: rows.sheetCount };
}

export type View = ReturnType<typeof createView>;
