import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Ask } from "./ask";
import type { Controller } from "./controller";
import type { Flow } from "./flow";
import { edgesOf, GHOST, PITCH } from "./layout";
import { keyOf } from "./order";
import type { Rake } from "./rake";
import { headOf } from "./rules";
import type { Target } from "./state";
import type { Pan } from "./types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => {
  fn();
  return true;
};

/** Index along one axis of the field: inside the window, the faded strip past it (open fields), or nothing. */
const indexOf = (v: number, inner: number, outer: number, count: number, open: boolean) =>
  v >= inner && v < outer ? Math.floor((v - inner) / PITCH) : open && v >= outer && v < outer + GHOST + 0.1 ? count : null;

/**
 * Maps pointer and keyboard input to the controller. Pressing on a pan
 * rakes it (a deliberate step), and dragging draws on: while the pointer
 * is held, every pan whose middle it crosses is tried as the next step,
 * and crossing back onto the previous pan undoes. Keys: arrows step,
 * Backspace undoes, H asks for a hint, 1–9 pick a lane system or an answer.
 */
export function createInput(stage: IsoStage, f: Flow, ctl: Controller, rake: Rake, ask: Ask) {
  const { state, scene } = f;
  const fr = scene.plan.frame;
  const e = edgesOf(fr);
  const drag = { last: "" };

  /** The pan under the pointer; `precise` asks for the pan's middle only (for drawing). */
  const panAt = (p: StagePointer, precise: boolean): Pan | null => {
    const g = stage.pickGround(p.clientX, p.clientY, 0);
    if (!g) return null;
    const local = scene.site.worldToLocal(g.clone());
    const m = indexOf(local.x, e.left, e.right, fr.cols, scene.plan.open);
    const n = indexOf(local.z, e.top, e.bottom, fr.rows, scene.plan.open);
    if (m === null || n === null) return null;
    const centre = scene.panPoint([n, m]);
    const near = Math.max(Math.abs(local.x - centre.x), Math.abs(local.z - centre.z)) <= (n >= fr.rows || m >= fr.cols ? 0.24 : 0.3);
    return !precise || near ? [n, m] : null;
  };

  const targetAt = (p: StagePointer, precise: boolean): Target | null => {
    const button = stage.pick(p.clientX, p.clientY, [scene.panel.group])?.userData.button as string | undefined;
    if (button) return { button };
    const pan = panAt(p, precise);
    return pan ? { pan: keyOf(pan) } : null;
  };

  const onPointer = (p: StagePointer) => {
    if (state.done) return;
    match(p.kind)
      .with("move", () => {
        ctl.hoverAt(targetAt(p, false));
        const pan = state.drawing ? panAt(p, true) : null;
        if (!pan || keyOf(pan) === drag.last) return;
        drag.last = keyOf(pan);
        rake.step(pan, false);
      })
      .with("down", () => {
        const t = targetAt(p, false);
        drag.last = t?.pan ?? "";
        state.drawing = f.round().kind === "rake" && !!t?.pan;
        ctl.tap(t);
      })
      .with("up", () => {
        state.drawing = false;
      })
      .exhaustive();
  };

  const arrow = (dn: number, dm: number) => {
    const [n, m] = headOf(state.path);
    rake.step([n + dn, m + dm], true);
  };

  const onKey = (key: string): boolean => {
    if (state.done) return false;
    const r = f.round();
    const digit = /^[1-9]$/.test(key) ? Number(key) - 1 : -1;
    return match(key)
      .with("Backspace", "Delete", () => handled(rake.undo))
      .with("h", "H", () => handled(() => (r.kind === "rake" ? rake.hint() : ask.hint())))
      .with("ArrowRight", () => handled(() => arrow(0, 1)))
      .with("ArrowLeft", () => handled(() => arrow(0, -1)))
      .with("ArrowDown", () => handled(() => arrow(1, 0)))
      .with("ArrowUp", () => handled(() => arrow(-1, 0)))
      .when(
        () => digit >= 0,
        () =>
          handled(() => {
            if (r.kind === "ask") return ask.answer(digit);
            const lane = f.view.choosing(r) ? r.choose?.[digit] : undefined;
            if (lane) rake.choose(lane);
          })
      )
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
