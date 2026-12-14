import { includes } from "lodash-es";
import type { Boarding } from "./boarding";
import type { CellLook } from "./bank";
import { LABEL_LOOK } from "./canoe";
import { clanColor } from "./people";
import type { Scene } from "./scene";
import { clanOf, occupant, waiting, type SessionState } from "./state";
import { boardText, pairText } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Keeps the river bank in step with the session state: seat numbers,
 * rowers and their pairs in the window of the jalur, rings on lit seats,
 * the bank cells (waiting rowers, known seat numbers), which keys work,
 * Sari's board with the race strip, and the hover ring.
 */
export function createView(scene: Scene, spec: Spec, labels: Labels, boarding: Boarding) {
  const { palette } = scene;
  const flashColor = (state: SessionState) => (state.flash?.tone === "bad" ? palette.soga : palette.sage);

  const syncCanoe = (state: SessionState) => {
    const canoe = scene.layer.canoe;
    if (!canoe) return;
    canoe.prev.setEnabled(state.offset > 0);
    canoe.setFirst(state.offset === 0);
    const hint = boarding.hintSeat();
    canoe.seats.forEach((seat, i) => {
      const s = state.offset + i + 1;
      const id = occupant(spec, state, s);
      const mine = state.explicit[s] !== undefined;
      const shown = id !== null && (state.phase === "naik" || includes(state.known, s));
      seat.setNumber(String(s));
      seat.setRower(id === null ? null : clanColor(palette, clanOf(id)));
      seat.setItem(shown && id ? pairText(labels, id) : "", mine ? LABEL_LOOK.naik : LABEL_LOOK.ikut);
      const lit = state.flash && includes(state.flash.seats, s);
      seat.setRing(lit ? flashColor(state) : hint === s ? palette.gold : null);
    });
  };

  const cellLook = (state: SessionState, id: string): CellLook => {
    if (state.flash && includes(state.flash.cells, id)) return state.flash.tone;
    if (state.phase === "naik" && spec.board?.rowers[state.item] === id) return "current";
    return state.cellSeat[id] !== undefined ? "known" : "plain";
  };

  const syncBank = (state: SessionState) => {
    const queue = waiting(spec, state);
    scene.layer.bank?.cells.forEach((cell) => {
      const seat = state.cellSeat[cell.id];
      cell.setText(seat === undefined ? "" : String(seat));
      cell.setLook(cellLook(state, cell.id));
      cell.setWaiting(includes(queue, cell.id));
    });
  };

  const syncKeys = (state: SessionState) => {
    const call = state.phase === "pacu" ? spec.race?.calls[state.call] : undefined;
    const typing = !state.done && (state.phase === "naik" || call !== undefined);
    const working = !state.done && call?.at !== undefined;
    const tall = !!scene.layer.plan?.tall;
    scene.layer.keypad?.keys.forEach((key) => {
      const id = key.def.id;
      const tool = ({ half: "bagi2", third: "bagi3", plus: "tambah1", empty: "kosong" } as Record<string, string>)[id];
      const page = id === "prev" || id === "next";
      key.group.visible = page ? tall : tool === undefined || includes(spec.tools, tool);
      const on = page ? id === "next" || state.offset > 0 : id === "comma" || tool !== undefined ? working : typing;
      key.setEnabled(on && !state.done && (id !== "plus" || call?.count === "kode"));
      key.setHot(state.hover?.key === id && !state.done);
    });
  };

  const syncMarkers = (state: SessionState) => {
    const at = state.hover && !state.done && state.hover.key === undefined ? scene.where(state.hover) : null;
    scene.hover.visible = !!at;
    if (at) scene.hover.position.set(at.x, Math.max(0.06, at.y), at.z);
    scene.hover.scale.setScalar(state.hover?.cell ? (scene.layer.plan?.cs ?? 0.8) * 1.1 : 1);
    syncKeys(state);
  };

  const sync = (state: SessionState) => {
    syncCanoe(state);
    syncBank(state);
    const text = boardText(labels, spec, { phase: state.phase, item: state.item, call: state.call, typed: state.typed, work: state.work, time: state.raceTime, tall: !!scene.layer.plan?.tall });
    scene.board.setText([text.sub, text.big, text.title]);
    const racing = (spec.race?.calls.length ?? 0) > 0 && state.phase !== "naik";
    scene.board.setCourse(racing ? state.progress : null, spec.race?.rival ? state.rival : null);
    syncMarkers(state);
  };

  /** Every frame: the race strip and the rowers' strokes. */
  const tick = (dt: number, state: SessionState, stroke: number) => {
    if (state.phase !== "naik") scene.board.setCourse((spec.race?.calls.length ?? 0) > 0 ? state.progress : null, spec.race?.rival ? state.rival : null);
    scene.layer.canoe?.seats.forEach((seat) => seat.pose(dt, stroke));
  };

  return { sync, syncMarkers, tick };
}

export type View = ReturnType<typeof createView>;
