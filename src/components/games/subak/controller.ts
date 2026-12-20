import { match } from "ts-pattern";
import type { GameEvent } from "../engine";
import { canPlace, openIndex, sourceById } from "./rules";
import { reachOf, sameTile, type Tile } from "./board-tiles";
import { fill, indexTex } from "./notation";
import { hudItems, springOf, withGateToggled, withSpringAt, type SessionState } from "./state";
import type { View } from "./view";
import type { Labels, Specification } from "./types";
import type { ToastTone } from "../engine/types";

interface ControllerDependencies {
  readonly specification: Specification;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly view: View;
  readonly flow: {
    readonly run: () => Promise<void>;
    readonly clearMarks: () => void;
    readonly whyAt: (tile: Tile) => string | undefined;
  };
  readonly emit: (gameEvent: GameEvent) => void;
}

/** Player actions on the subak: lift, place, open/close gates, hover, release water. */
export function createController({ specification, labels, state, view, flow, emit }: ControllerDependencies) {
  const toast = (text: string, tone: ToastTone = "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(specification, state, labels) });
  const refresh = () => view.synchronize(state);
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
    const source = id ? sourceById(specification, id) : undefined;
    if (!id || !spring || !source) return false;
    if (sameTile(spring.at, tile)) {
      drop();
      return true;
    }
    if (!canPlace(specification, state.springs, id, tile)) {
      toast(labels.toastBlocked);
      return false;
    }
    Object.assign(state, { springs: withSpringAt(state.springs, id, tile), moves: state.moves + 1, held: null });
    toast(fill(labels.toastPlaced, { name: source.name, n: reachOf(specification, source, tile).length }), "good");
    changed();
    return true;
  };

  const toggle = (id: string) => {
    const source = sourceById(specification, id);
    Object.assign(state, { springs: withGateToggled(state.springs, id), moves: state.moves + 1 });
    const isOpen = !!springOf(state, id)?.open;
    toast(
      fill(isOpen ? labels.toastGateOpen : labels.toastGateClosed, {
        name: source?.name ?? id,
        index: indexTex(openIndex(specification, state.springs)),
      })
    );
    changed();
  };

  /** Click/keypress on a spring: gates toggle, fixed springs explain, movable ones lift. */
  const touchSpring = (id: string) => {
    const source = sourceById(specification, id);
    if (!source || state.isBusy || state.isDone) return;
    const whenFixedAndGate = () => toggle(id);
    const whenFixed = () => toast(fill(labels.toastFixed, { name: source.name }));
    const whenHeld = () => drop();
    const otherwiseLiftSpring = () => {
      state.held = id;
      state.pressAt = springOf(state, id)?.at ?? [-99, -99];
      refresh();
    };
    match({ fixed: !!source.fixed, gate: !!source.gate, isHeld: state.held === id })
      .with({ fixed: true, gate: true }, whenFixedAndGate)
      .with({ fixed: true }, whenFixed)
      .with({ isHeld: true }, whenHeld)
      .otherwise(otherwiseLiftSpring);
  };

  const hoverAt = (tile: Tile | null) => {
    if (sameTile(tile, state.hover) || (!tile && !state.hover)) return;
    state.hover = tile;
    refresh();
    const why = tile ? flow.whyAt(tile) : undefined;
    if (why && !state.isBusy) toast(why, "bad");
  };

  const release = () => {
    if (state.isDone) return;
    void flow.run().then(refresh);
    refresh();
  };

  return { place, touchSpring, hoverAt, drop, release, hud, refresh };
}

export type Controller = ReturnType<typeof createController>;
