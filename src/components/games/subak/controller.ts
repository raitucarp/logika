import { match } from "ts-pattern";
import type { GameEvent } from "../engine";
import { canPlace, openIndex, reachOf, sameTile, sourceById, type Tile } from "./rules";
import { fill, indexTex } from "./notation";
import { hudItems, springOf, withGateToggled, withSpringAt, type SessionState } from "./state";
import type { View } from "./view";
import type { Labels, Spec } from "./types";

interface ControllerDeps {
  spec: Spec;
  labels: Labels;
  state: SessionState;
  view: View;
  flow: { run: () => Promise<void>; clearMarks: () => void; whyAt: (t: Tile) => string | undefined };
  emit: (e: GameEvent) => void;
}

/** Player actions on the subak: lift, place, open/close gates, hover, release water. */
export function createController({ spec, labels, state, view, flow, emit }: ControllerDeps) {
  const toast = (text: string, tone: "good" | "bad" | "info" = "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(spec, state, labels) });
  const refresh = () => view.sync(state);
  const changed = () => {
    flow.clearMarks();
    hud();
    refresh();
  };

  const drop = () => {
    state.held = null;
    refresh();
  };

  const place = (tile: Tile) => {
    const id = state.held;
    const spring = id ? springOf(state, id) : undefined;
    const src = id ? sourceById(spec, id) : undefined;
    if (!id || !spring || !src) return false;
    if (sameTile(spring.at, tile)) {
      drop();
      return true;
    }
    if (!canPlace(spec, state.springs, id, tile)) {
      toast(labels.toastBlocked);
      return false;
    }
    Object.assign(state, { springs: withSpringAt(state.springs, id, tile), moves: state.moves + 1, held: null });
    toast(fill(labels.toastPlaced, { name: src.name, n: reachOf(spec, src, tile).length }), "good");
    changed();
    return true;
  };

  const toggle = (id: string) => {
    const src = sourceById(spec, id);
    Object.assign(state, { springs: withGateToggled(state.springs, id), moves: state.moves + 1 });
    const open = !!springOf(state, id)?.open;
    toast(fill(open ? labels.toastGateOpen : labels.toastGateClosed, { name: src?.name ?? id, index: indexTex(openIndex(spec, state.springs)) }));
    changed();
  };

  /** Click/keypress on a spring: gates toggle, fixed springs explain, movable ones lift. */
  const touchSpring = (id: string) => {
    const src = sourceById(spec, id);
    if (!src || state.busy || state.done) return;
    match({ fixed: !!src.fixed, gate: !!src.gate, held: state.held === id })
      .with({ fixed: true, gate: true }, () => toggle(id))
      .with({ fixed: true }, () => toast(fill(labels.toastFixed, { name: src.name })))
      .with({ held: true }, () => drop())
      .otherwise(() => {
        state.held = id;
        state.pressAt = springOf(state, id)?.at ?? [-99, -99];
        refresh();
      });
  };

  const hoverAt = (tile: Tile | null) => {
    if (sameTile(tile, state.hover) || (!tile && !state.hover)) return;
    state.hover = tile;
    refresh();
    const why = tile ? flow.whyAt(tile) : undefined;
    if (why && !state.busy) toast(why, "bad");
  };

  const release = () => {
    if (state.done) return;
    void flow.run().then(refresh);
    refresh();
  };

  return { place, touchSpring, hoverAt, drop, release, hud, refresh };
}

export type Controller = ReturnType<typeof createController>;
