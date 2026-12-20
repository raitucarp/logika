import { map } from "lodash-es";
import { cellKey, isPattern, toolCells } from "./rules";
import { orderOf, type SessionState } from "./state";
import type { Scene } from "./scene";
import type { Specification } from "./types";

/** Mirrors the session state into the scene: dyed crossings, stamp preview, cursor and tool plaques. */
export function createView(specification: Specification, state: SessionState, scene: Scene) {
  const length = specification.members.length;
  const seen = { tools: "" };

  /** Crossings the active (or previewed) tool would dye, glowing on the mat. */
  const ghost = () => {
    const focus = state.hover ?? state.cursor;
    const kind = state.preview ?? (state.tool === "dot" ? null : state.tool);
    const isWeaving = orderOf(specification, state).kind === "weave";
    if (!kind || !isWeaving || state.isDone || (!isPattern(kind) && !focus)) return new Set<string>();
    return new Set(map(toolCells(kind, length, focus), cellKey));
  };

  const refresh = () => {
    const focus = state.hover ?? state.cursor;
    scene.material.synchronize(state.dyed, ghost(), state.isLocked);
    scene.cursor.synchronize(focus);
    scene.loom.highlight(focus?.[0] ?? null, focus?.[1] ?? null);
    // Re-drawing plaque textures is costly: only when the tool or its uses changed.
    const tools = `${state.tool}|${JSON.stringify(state.uses)}`;
    if (tools !== seen.tools) scene.rack.setTools(state.tool, state.uses);
    seen.tools = tools;
  };

  return { refresh };
}
