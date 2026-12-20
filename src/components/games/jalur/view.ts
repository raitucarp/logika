import { constant, includes } from "lodash-es";
import { match } from "ts-pattern";
import type { Boarding } from "./boarding";
import type { CellLook } from "./bank";
import { LABEL_LOOK } from "./canoe";
import { clanColor } from "./people";
import type { Scene } from "./scene";
import { clanOf, occupant, waiting } from "./state";
import { type SessionState } from "./session-types";
import { boardText } from "./text";
import { pairText } from "./seat-text";
import type { Labels, Specification } from "./types";
import type { RefreshBankCellInput, RefreshKeyInput, RefreshSeatInput, StrokeRowerInput } from "./view-types";

/** The tool each working key of the pad stands for. */
const TOOL_OF_KEY: Record<string, string | undefined> = {
  half: "bagi2",
  third: "bagi3",
  plus: "tambah1",
  empty: "kosong",
};

/**
 * Keeps the river bank in step with the session state: seat numbers,
 * rowers and their pairs in the window of the jalur, rings on lit seats,
 * the bank cells (waiting rowers, known seat numbers), which keys work,
 * Sari's board with the race strip, and the hover ring.
 */
export function createView(scene: Scene, specification: Specification, labels: Labels, boarding: Boarding) {
  const { race, tools } = specification;
  const { palette, layer, where, board } = scene;
  const flashColor = ({ flash }: SessionState) => (flash?.tone === "bad" ? palette.soga : palette.sage);

  const synchronizeCanoe = (state: SessionState) => {
    const { canoe } = layer;
    if (!canoe) return;
    canoe.previous.setEnabled(state.offset > 0);
    canoe.setFirst(state.offset === 0);
    const hint = boarding.hintSeat();
    const refreshSeat = ({ setNumber, setRower, setItem, setRing }: RefreshSeatInput, index: number) => {
      const seat = state.offset + index + 1;
      const id = occupant(specification, state, seat);
      const isMine = state.explicit[seat] !== undefined;
      const isShown = id !== null && (state.phase === "naik" || includes(state.known, seat));
      setNumber(String(seat));
      setRower(id === null ? null : clanColor(palette, clanOf(id)));
      setItem(isShown && id ? pairText(labels, id) : "", isMine ? LABEL_LOOK.naik : LABEL_LOOK.ikut);
      const isLit = state.flash && includes(state.flash.seats, seat);
      const whenLit = () => flashColor(state);
      setRing(
        match(isLit)
          .when(constant(isLit), whenLit)
          .when(constant(hint === seat), constant(palette.gold))
          .otherwise(constant(null))
      );
    };
    canoe.seats.forEach(refreshSeat);
  };

  const cellLook = (state: SessionState, id: string): CellLook => {
    if (state.flash && includes(state.flash.cells, id)) return state.flash.tone;
    if (state.phase === "naik" && specification.board?.rowers[state.item] === id) return "current";
    return state.cellSeat[id] !== undefined ? "known" : "plain";
  };

  const synchronizeBank = (state: SessionState) => {
    const queue = waiting(specification, state);
    const refreshBankCell = ({ id, setText, setLook, setWaiting }: RefreshBankCellInput) => {
      const seat = state.cellSeat[id];
      setText(seat === undefined ? "" : String(seat));
      setLook(cellLook(state, id));
      setWaiting(includes(queue, id));
    };
    layer.bank?.cells.forEach(refreshBankCell);
  };

  const synchronizeKeys = (state: SessionState) => {
    const call = state.phase === "pacu" ? race?.calls[state.call] : undefined;
    const isTyping = !state.isDone && (state.phase === "naik" || call !== undefined);
    const isWorking = !state.isDone && call?.at !== undefined;
    const isTall = !!layer.plan?.isTall;
    const refreshKey = ({ definition, group, setEnabled, setHot }: RefreshKeyInput) => {
      const { id } = definition;
      const tool = TOOL_OF_KEY[id];
      const isPage = id === "prev" || id === "next";
      group.visible = isPage ? isTall : tool === undefined || includes(tools, tool);
      const isOn = match(isPage)
        .when(constant(isPage), constant(id === "next" || state.offset > 0))
        .when(constant(id === "comma" || tool !== undefined), constant(isWorking))
        .otherwise(constant(isTyping));
      setEnabled(isOn && !state.isDone && (id !== "plus" || call?.count === "kode"));
      setHot(state.hover?.key === id && !state.isDone);
    };
    layer.keypad?.keys.forEach(refreshKey);
  };

  const synchronizeMarkers = (state: SessionState) => {
    const at = state.hover && !state.isDone && state.hover.key === undefined ? where(state.hover) : null;
    scene.hover.visible = !!at;
    if (at) scene.hover.position.set(at.x, Math.max(0.06, at.y), at.z);
    scene.hover.scale.setScalar(state.hover?.cell ? (layer.plan?.cellSize ?? 0.8) * 1.1 : 1);
    synchronizeKeys(state);
  };

  const synchronize = (state: SessionState) => {
    synchronizeCanoe(state);
    synchronizeBank(state);
    const text = boardText(labels, specification, {
      phase: state.phase,
      item: state.item,
      call: state.call,
      typed: state.typed,
      work: state.work,
      time: state.raceTime,
      isTall: !!layer.plan?.isTall,
    });
    board.setText([text.sub, text.big, text.title]);
    const isRacing = (race?.calls.length ?? 0) > 0 && state.phase !== "naik";
    board.setCourse(isRacing ? state.progress : null, race?.rival ? state.rival : null);
    synchronizeMarkers(state);
  };

  /** Every frame: the race strip and the rowers' strokes. */
  const tick = (deltaSeconds: number, state: SessionState, stroke: number) => {
    if (state.phase !== "naik")
      board.setCourse((race?.calls.length ?? 0) > 0 ? state.progress : null, race?.rival ? state.rival : null);
    const strokeRower = ({ pose }: StrokeRowerInput) => pose(deltaSeconds, stroke);
    layer.canoe?.seats.forEach(strokeRower);
  };

  return { synchronize, synchronizeMarkers, tick };
}

export type View = ReturnType<typeof createView>;
