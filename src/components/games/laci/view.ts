import { includes } from "lodash-es";
import { match } from "ts-pattern";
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
  const { steps, scheme, hint } = spec;
  const { palette, layer, where, desk } = scene;
  const flashColor = ({ flash }: SessionState) => (flash?.tone === "bad" ? palette.soga : palette.sage);

  /** The item a delivery is placing now (pairs and fractions light their tray cell). */
  const current = (state: SessionState) => {
    const step = steps[state.step];
    return step?.kind === "tata" ? step.items[state.item] : undefined;
  };

  const syncRack = (state: SessionState) => {
    const { rack } = layer;
    if (!rack) return;
    rack.prev.setEnabled(state.offset > 0);
    rack.slots.forEach(({ setNumber, setItem, setLook, setRing }, index) => {
      const code = state.offset + index;
      const put = state.placed[code] ?? [];
      const isShut = spec.rack === "tutup" && put.length === 0 && !includes(state.opened, code);
      const inside = isShut ? null : contentAt(spec, state, code);
      setNumber(String(code));
      setItem(inside === null ? "" : itemText(labels, inside));
      const isCrash = put.length > 1 && scheme !== "pecahan";
      setLook(match(isCrash)
        .when(() => isCrash, () => "crash" as const)
        .when(() => isShut, () => "closed" as const)
        .when(() => inside === null, () => "empty" as const)
        .otherwise(() => "filled" as const));
      setRing(state.flash && includes(state.flash.drawers, code) ? flashColor(state) : null);
    });
  };

  const cellLook = (state: SessionState, id: string): CellLook => {
    if (state.flash && includes(state.flash.cells, id)) return state.flash.tone;
    const item = current(state);
    if (item === id && scheme !== "tripel") return "current";
    const [n, m] = nums(id);
    const [a, b] = item === undefined || scheme !== "zigzag" ? [NaN, NaN] : nums(item);
    if (hint && n + m === a + b) return "hint";
    return state.cellCodes[id] !== undefined ? "known" : "plain";
  };

  const syncTray = (state: SessionState) =>
    layer.tray?.cells.forEach(({ id, setText, setLook }) => {
      const code = state.cellCodes[id];
      setText(match(spec)
        .when(() => spec.tray?.kind === "biner", () => itemText(labels, id))
        .when(() => code === undefined, () => "")
        .otherwise(() => String(code)));
      setLook(cellLook(state, id));
    });

  const syncMarkers = (state: SessionState) => {
    const at = state.hover && !state.isDone ? where(state.hover) : null;
    scene.hover.visible = !!at;
    if (at) scene.hover.position.set(at.x, 0.06, at.z);
    scene.hover.scale.setScalar(match(state)
      .when(() => state.hover?.button === "aman", () => 1.6)
      .when(() => state.hover?.cell, () => (layer.plan?.cs ?? 0.8) * 1.1)
      .otherwise(() => 1));
    desk.aman.setHot(state.hover?.button === "aman");
  };

  const sync = (state: SessionState) => {
    syncRack(state);
    syncTray(state);
    const step = steps[state.step] ?? steps[0];
    const text = deskText(labels, spec, step, { item: state.item, chain: state.chain, sent: state.sent.length });
    desk.setText([text.sub, text.big, text.title]);
    desk.setAman(step.kind === "uji" && !state.isDone);
    syncMarkers(state);
  };

  const tick = (deltaSeconds: number, state: SessionState) =>
    layer.rack?.slots.forEach(({ pose }, index) => pose(state.hover?.slot === index && !state.isDone, deltaSeconds));

  return { sync, syncMarkers, tick };
}

export type View = ReturnType<typeof createView>;
