import { includes } from "lodash-es";
import { match } from "ts-pattern";
import type { Boarding } from "./boarding";
import type { CellLook } from "./bank";
import { LABEL_LOOK } from "./canoe";
import { clanColor } from "./people";
import type { Scene } from "./scene";
import { clanOf, occupant, waiting, type SessionState } from "./state";
import { boardText, pairText } from "./text";
import type { Labels, Spec } from "./types";

/** The tool each working key of the pad stands for. */
const TOOL_OF_KEY: Record<string, string | undefined> = { half: "bagi2", third: "bagi3", plus: "tambah1", empty: "kosong" };

/**
 * Keeps the river bank in step with the session state: seat numbers,
 * rowers and their pairs in the window of the jalur, rings on lit seats,
 * the bank cells (waiting rowers, known seat numbers), which keys work,
 * Sari's board with the race strip, and the hover ring.
 */
export function createView(scene: Scene, spec: Spec, labels: Labels, boarding: Boarding) {
  const { race, tools } = spec;
  const { palette, layer, where, board } = scene;
  const flashColor = ({ flash }: SessionState) => (flash?.tone === "bad" ? palette.soga : palette.sage);

  const syncCanoe = (state: SessionState) => {
    const { canoe } = layer;
    if (!canoe) return;
    canoe.prev.setEnabled(state.offset > 0);
    canoe.setFirst(state.offset === 0);
    const hint = boarding.hintSeat();
    canoe.seats.forEach(({ setNumber, setRower, setItem, setRing }, index) => {
      const s = state.offset + index + 1;
      const id = occupant(spec, state, s);
      const isMine = state.explicit[s] !== undefined;
      const isShown = id !== null && (state.phase === "naik" || includes(state.known, s));
      setNumber(String(s));
      setRower(id === null ? null : clanColor(palette, clanOf(id)));
      setItem(isShown && id ? pairText(labels, id) : "", isMine ? LABEL_LOOK.naik : LABEL_LOOK.ikut);
      const isLit = state.flash && includes(state.flash.seats, s);
      setRing(match(isLit)
        .when(() => isLit, () => flashColor(state))
        .when(() => hint === s, () => palette.gold)
        .otherwise(() => null));
    });
  };

  const cellLook = (state: SessionState, id: string): CellLook => {
    if (state.flash && includes(state.flash.cells, id)) return state.flash.tone;
    if (state.phase === "naik" && spec.board?.rowers[state.item] === id) return "current";
    return state.cellSeat[id] !== undefined ? "known" : "plain";
  };

  const syncBank = (state: SessionState) => {
    const queue = waiting(spec, state);
    layer.bank?.cells.forEach(({ id, setText, setLook, setWaiting }) => {
      const seat = state.cellSeat[id];
      setText(seat === undefined ? "" : String(seat));
      setLook(cellLook(state, id));
      setWaiting(includes(queue, id));
    });
  };

  const syncKeys = (state: SessionState) => {
    const call = state.phase === "pacu" ? race?.calls[state.call] : undefined;
    const isTyping = !state.isDone && (state.phase === "naik" || call !== undefined);
    const isWorking = !state.isDone && call?.at !== undefined;
    const isTall = !!layer.plan?.isTall;
    layer.keypad?.keys.forEach(({ def, group, setEnabled, setHot }) => {
      const { id } = def;
      const tool = TOOL_OF_KEY[id];
      const isPage = id === "prev" || id === "next";
      group.visible = isPage ? isTall : tool === undefined || includes(tools, tool);
      const isOn = match(isPage)
        .when(() => isPage, () => id === "next" || state.offset > 0)
        .when(() => id === "comma" || tool !== undefined, () => isWorking)
        .otherwise(() => isTyping);
      setEnabled(isOn && !state.isDone && (id !== "plus" || call?.count === "kode"));
      setHot(state.hover?.key === id && !state.isDone);
    });
  };

  const syncMarkers = (state: SessionState) => {
    const at = state.hover && !state.isDone && state.hover.key === undefined ? where(state.hover) : null;
    scene.hover.visible = !!at;
    if (at) scene.hover.position.set(at.x, Math.max(0.06, at.y), at.z);
    scene.hover.scale.setScalar(state.hover?.cell ? (layer.plan?.cs ?? 0.8) * 1.1 : 1);
    syncKeys(state);
  };

  const sync = (state: SessionState) => {
    syncCanoe(state);
    syncBank(state);
    const text = boardText(labels, spec, { phase: state.phase, item: state.item, call: state.call, typed: state.typed, work: state.work, time: state.raceTime, isTall: !!layer.plan?.isTall });
    board.setText([text.sub, text.big, text.title]);
    const isRacing = (race?.calls.length ?? 0) > 0 && state.phase !== "naik";
    board.setCourse(isRacing ? state.progress : null, race?.rival ? state.rival : null);
    syncMarkers(state);
  };

  /** Every frame: the race strip and the rowers' strokes. */
  const tick = (deltaSeconds: number, state: SessionState, stroke: number) => {
    if (state.phase !== "naik") board.setCourse((race?.calls.length ?? 0) > 0 ? state.progress : null, race?.rival ? state.rival : null);
    layer.canoe?.seats.forEach(({ pose }) => pose(deltaSeconds, stroke));
  };

  return { sync, syncMarkers, tick };
}

export type View = ReturnType<typeof createView>;
