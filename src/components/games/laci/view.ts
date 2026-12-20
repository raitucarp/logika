import { constant, includes } from "lodash-es";
import { match } from "ts-pattern";
import { contentAt } from "./actions";
import { numbers } from "./cabinet-codes";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { deskText, itemText } from "./text";
import type { CellLook } from "./tray";
import type { Labels, Specification } from "./types";
import type { FrontLook } from "./rack";

interface SynchronizeDrawerInput {
  setNumber: (text: string) => void;
  setItem: (text: string) => void;
  setLook: (look: FrontLook) => void;
  setRing: (color: string | null) => void;
}

interface SynchronizeTrayCellInput {
  id: string;
  setText: (newText: string) => void;
  setLook: (look: CellLook) => void;
}

interface PoseDrawerInput {
  pose: (isHot: boolean, deltaSeconds: number) => void;
}

const whenCrash = () => "crash" as const;
const whenShut = () => "closed" as const;
const whenMissingInside = () => "empty" as const;
const otherwiseFilled = () => "filled" as const;

/**
 * Keeps the shop in step with the session state: drawer numbers and fronts
 * for the visible window, the codes written on the tray, the diagonal hint,
 * the rings of lit drawers, the order board and the hover ring.
 */
export function createView(specification: Specification, labels: Labels, scene: Scene) {
  const { steps, scheme, hint } = specification;
  const { palette, layer, where, desk } = scene;
  const flashColor = ({ flash }: SessionState) => (flash?.tone === "bad" ? palette.soga : palette.sage);

  /** The item a delivery is placing now (pairs and fractions light their tray cell). */
  const current = (state: SessionState) => {
    const step = steps[state.step];
    return step?.kind === "tata" ? step.items[state.item] : undefined;
  };

  const synchronizeRack = (state: SessionState) => {
    const { rack } = layer;
    if (!rack) return;
    rack.previous.setEnabled(state.offset > 0);
    const synchronizeDrawer = ({ setNumber, setItem, setLook, setRing }: SynchronizeDrawerInput, index: number) => {
      const code = state.offset + index;
      const put = state.placed[code] ?? [];
      const isShut = specification.rack === "tutup" && put.length === 0 && !includes(state.opened, code);
      const inside = isShut ? null : contentAt(specification, state, code);
      setNumber(String(code));
      setItem(inside === null ? "" : itemText(labels, inside));
      const isCrash = put.length > 1 && scheme !== "pecahan";
      setLook(
        match(isCrash)
          .when(constant(isCrash), whenCrash)
          .when(constant(isShut), whenShut)
          .when(constant(inside === null), whenMissingInside)
          .otherwise(otherwiseFilled)
      );
      setRing(state.flash && includes(state.flash.drawers, code) ? flashColor(state) : null);
    };
    rack.slots.forEach(synchronizeDrawer);
  };

  const cellLook = (state: SessionState, id: string): CellLook => {
    if (state.flash && includes(state.flash.cells, id)) return state.flash.tone;
    const item = current(state);
    if (item === id && scheme !== "tripel") return "current";
    const [row, column] = numbers(id);
    const [first, second] = item === undefined || scheme !== "zigzag" ? [NaN, NaN] : numbers(item);
    if (hint && row + column === first + second) return "hint";
    return state.cellCodes[id] !== undefined ? "known" : "plain";
  };

  const synchronizeTray = (state: SessionState) => {
    const synchronizeTrayCell = ({ id, setText, setLook }: SynchronizeTrayCellInput) => {
      const code = state.cellCodes[id];
      const isBiner = () => specification.tray?.kind === "biner";
      const whenBiner = () => itemText(labels, id);
      const otherwiseCodeText = () => String(code);
      setText(
        match(specification)
          .when(isBiner, whenBiner)
          .when(constant(code === undefined), constant(""))
          .otherwise(otherwiseCodeText)
      );
      setLook(cellLook(state, id));
    };
    return layer.tray?.cells.forEach(synchronizeTrayCell);
  };

  const synchronizeMarkers = (state: SessionState) => {
    const at = state.hover && !state.isDone ? where(state.hover) : null;
    scene.hover.visible = !!at;
    if (at) scene.hover.position.set(at.x, 0.06, at.z);
    const isAman = () => state.hover?.button === "aman";
    const hasCell = () => state.hover?.cell;
    const whenHasCell = () => (layer.plan?.cellSize ?? 0.8) * 1.1;
    scene.hover.scale.setScalar(
      match(state).when(isAman, constant(1.6)).when(hasCell, whenHasCell).otherwise(constant(1))
    );
    desk.aman.setHot(state.hover?.button === "aman");
  };

  const synchronize = (state: SessionState) => {
    synchronizeRack(state);
    synchronizeTray(state);
    const step = steps[state.step] ?? steps[0];
    const text = deskText(labels, specification, step, {
      item: state.item,
      chain: state.chain,
      sent: state.sent.length,
    });
    desk.setText([text.sub, text.big, text.title]);
    desk.setAman(step.kind === "uji" && !state.isDone);
    synchronizeMarkers(state);
  };

  const tick = (deltaSeconds: number, state: SessionState) => {
    const poseDrawer = ({ pose }: PoseDrawerInput, index: number) =>
      pose(state.hover?.slot === index && !state.isDone, deltaSeconds);
    return layer.rack?.slots.forEach(poseDrawer);
  };

  return { synchronize, synchronizeMarkers, tick };
}

export type View = ReturnType<typeof createView>;
