import { find } from "lodash-es";
import type { Scene } from "./scene";
import { current, type SessionState } from "./state";
import { panelOf } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Keeps the night in step with the session state: the desk (the close
 * button while editing, the lamp's buttons for the boat being answered),
 * the book grid with its dots and gold rings, and every frame the boats,
 * the gold ring under the boat the lamp answers and the hover ring.
 */
export function createView(scene: Scene, spec: Spec, labels: Labels, state: SessionState) {
  const { panel, syncBoats, markBoat, ring, chosen, hovered } = scene;
  const hoverBoat = () => (state.hover?.boat !== undefined ? (find(state.boats, { id: state.hover.boat }) ?? null) : null);

  /** Desk and book; call after every change. */
  const sync = () => {
    const boat = current(state);
    panel.show(panelOf(spec, labels, state.phase, !!boat?.spec.reverse));
    scene.book?.sync(state.book, state.lit, state.phase === "edit" ? (state.hover?.cell ?? null) : null);
    panel.highlight(state.hover?.button ?? null);
  };

  /** Boats and rings; call every frame (boats move). */
  const frame = () => {
    syncBoats(state.boats);
    const hover = state.isDone ? null : hoverBoat();
    markBoat(ring, hover);
    markBoat(chosen, state.isDone || state.phase !== "watch" ? null : current(state));
    hovered(hover);
  };

  return { sync, frame };
}

export type View = ReturnType<typeof createView>;
