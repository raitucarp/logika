import { includes } from "lodash-es";
import { contentAt } from "./actions";
import { nums } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { deskText, itemText } from "./text";
import type { CellLook } from "./tray";
import type { Labels, Spec } from "./types";

/**
 * Keeps the shop in step with the session state: drawer numbers and fronts
 * for the visible window, the codes written on the tray, the diagonal hint,
 * the rings of lit drawers, the order board and the hover ring.
 */
export function createView(spec: Spec, labels: Labels, scene: Scene) {
  const { palette } = scene;
  const flashColor = (state: SessionState) => (state.flash?.tone === "bad" ? palette.soga : palette.sage);

  /** The item a delivery is placing now (pairs and fractions light their tray cell). */
  const current = (state: SessionState) => {
    const step = spec.steps[state.step];
    return step?.kind === "tata" ? step.items[state.item] : undefined;
  };

  const syncRack = (state: SessionState) => {
    const rack = scene.layer.rack;
    if (!rack) return;
    rack.prev.setEnabled(state.offset > 0);
    rack.slots.forEach((slot, i) => {
      const code = state.offset + i;
      const put = state.placed[code] ?? [];
      const shut = spec.rack === "tutup" && put.length === 0 && !includes(state.opened, code);
      const inside = shut ? null : contentAt(spec, state, code);
      slot.setNumber(String(code));
      slot.setItem(inside === null ? "" : itemText(labels, inside));
      const crash = put.length > 1 && spec.scheme !== "pecahan";
      slot.setLook(crash ? "crash" : shut ? "closed" : inside === null ? "empty" : "filled");
      slot.setRing(state.flash && includes(state.flash.drawers, code) ? flashColor(state) : null);
    });
  };

  const cellLook = (state: SessionState, id: string): CellLook => {
    if (state.flash && includes(state.flash.cells, id)) return state.flash.tone;
    const item = current(state);
    if (item === id && spec.scheme !== "tripel") return "current";
    const [n, m] = nums(id);
    const [a, b] = item === undefined || spec.scheme !== "zigzag" ? [NaN, NaN] : nums(item);
    if (spec.hint && n + m === a + b) return "hint";
    return state.cellCodes[id] !== undefined ? "known" : "plain";
  };

  const syncTray = (state: SessionState) =>
    scene.layer.tray?.cells.forEach((cell) => {
      const code = state.cellCodes[cell.id];
      cell.setText(spec.tray?.kind === "biner" ? itemText(labels, cell.id) : code === undefined ? "" : String(code));
      cell.setLook(cellLook(state, cell.id));
    });

  const syncMarkers = (state: SessionState) => {
    const at = state.hover && !state.done ? scene.where(state.hover) : null;
    scene.hover.visible = !!at;
    if (at) scene.hover.position.set(at.x, 0.06, at.z);
    scene.hover.scale.setScalar(state.hover?.button === "aman" ? 1.6 : state.hover?.cell ? (scene.layer.plan?.cs ?? 0.8) * 1.1 : 1);
    scene.desk.aman.setHot(state.hover?.button === "aman");
  };

  const sync = (state: SessionState) => {
    syncRack(state);
    syncTray(state);
    const step = spec.steps[state.step] ?? spec.steps[0];
    const text = deskText(labels, spec, step, { item: state.item, chain: state.chain, sent: state.sent.length });
    scene.desk.setText([text.sub, text.big, text.title]);
    scene.desk.setAman(step.kind === "uji" && !state.done);
    syncMarkers(state);
  };

  const tick = (dt: number, state: SessionState) =>
    scene.layer.rack?.slots.forEach((slot, i) => slot.pose(state.hover?.slot === i && !state.done, dt));

  return { sync, syncMarkers, tick };
}

export type View = ReturnType<typeof createView>;
