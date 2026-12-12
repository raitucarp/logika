import { find, last, reject } from "lodash-es";
import { P, match } from "ts-pattern";
import { shake } from "../engine";
import type { GameEvent, IsoStage } from "../engine";
import { edgeKey, hasEdge, isBanned, isFixed, sameEdge } from "./rules";
import { contractOf, hudItems, sameTarget, type SessionState, type Target } from "./state";
import { arrow, badge, fill } from "./text";
import type { View } from "./view";
import type { Edge, Labels, Prop, Spec } from "./types";

interface ControllerDeps {
  stage: IsoStage;
  spec: Spec;
  labels: Labels;
  state: SessionState;
  view: View;
  emit: (e: GameEvent) => void;
  flow: { check: () => unknown; reject: () => unknown };
}

/** Player actions: pick a stall, lay or roll up ribbons, undo, read badges, call the inspector, reject a contract. */
export function createController({ stage, spec, labels, state, view, emit, flow }: ControllerDeps) {
  const toast = (text: string, tone: "good" | "bad" | "info" = "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(spec, state, labels) });
  const refresh = () => view.sync(state);
  const idle = () => !state.busy && !state.done;
  const contract = () => contractOf(spec, state);

  /** Any change on the water wipes the stamps of the last inspection. */
  const changed = () => {
    Object.assign(state, { stamps: {}, reasons: {} });
    hud();
    refresh();
  };

  const vars = (e: Edge) => ({ e: arrow(e), x: e[0], y: e[1], left: contract().budget - state.laid.length });

  const toggle = (e: Edge) => {
    const c = contract();
    const on = hasEdge(state.laid, e);
    const outcome = match({ fixed: isFixed(c, e), on, banned: isBanned(c, e), full: state.laid.length >= c.budget })
      .with({ fixed: true }, () => "fixed" as const)
      .with({ on: true }, () => "remove" as const)
      .with({ banned: true }, () => "banned" as const)
      .with({ full: true }, () => "full" as const)
      .otherwise(() => "add" as const);
    match(outcome)
      .with("fixed", () => toast(fill(labels.toastFixed, vars(e))))
      .with("banned", () => toast(fill(labels.toastBanned, vars(e)), "bad"))
      .with("full", () => {
        shake(stage, 0.06, 0.25);
        toast(fill(labels.toastNoRibbon, vars(e)), "bad");
      })
      .with("remove", () => {
        Object.assign(state, { laid: reject(state.laid, (f) => sameEdge(f, e)), history: reject(state.history, (f) => sameEdge(f, e)) });
        toast(fill(labels.toastRemove, vars(e)));
      })
      .with("add", () => {
        Object.assign(state, { laid: [...state.laid, e], history: [...state.history, e] });
        toast(fill(e[0] === e[1] ? labels.toastAddLoop : labels.toastAdd, vars(e)), "good");
      })
      .exhaustive();
    if (outcome === "add" || outcome === "remove") changed();
  };

  /** First click picks where a ribbon starts; the second lays (or rolls up) the ribbon to that stall. */
  const tapStall = (id: string) => {
    if (!idle()) return;
    const from = state.from;
    state.from = from ? null : id;
    if (from) toggle([from, id]);
    else toast(fill(labels.toastFrom, { x: id }));
    hud();
    refresh();
  };

  const edgeOf = (key: string): Edge | undefined => find([...(contract().fixed ?? []), ...state.laid], (e) => edgeKey(e) === key);

  const tapEdge = (key: string) => {
    const e = edgeOf(key);
    if (!idle() || !e) return;
    state.from = null;
    toggle(e);
  };

  const tapGhost = (key: string) => {
    const [x, y] = key.split(">");
    if (!idle() || !x || !y) return;
    state.from = null;
    toggle([x, y]);
  };

  const undo = () => {
    const e = last(state.history);
    if (!idle()) return;
    if (!e) return toast(labels.toastUndoEmpty);
    toggle(e);
  };

  const explainBadge = (prop: Prop) => toast(state.reasons[prop] ?? badge(labels, "def", prop), state.reasons[prop] ? "bad" : "info");

  const deselect = () => {
    if (!state.from) return;
    state.from = null;
    hud();
    refresh();
  };

  /** One click (or key) on whatever is under it. */
  const tap = (t: Target | null) => {
    if (state.done) return;
    match(t ?? {})
      .with({ stall: P.string }, ({ stall }) => tapStall(stall))
      .with({ edge: P.string }, ({ edge }) => tapEdge(edge))
      .with({ ghost: P.string }, ({ ghost }) => tapGhost(ghost))
      .with({ badge: P.string }, ({ badge: b }) => explainBadge(b))
      .with({ action: "check" }, () => idle() && flow.check())
      .with({ action: "reject" }, () => idle() && flow.reject())
      .otherwise(deselect);
  };

  /** Hover moves the marker; reaching a badge explains it (or repeats why it failed). */
  const hoverAt = (t: Target | null) => {
    if (sameTarget(t, state.hover) || (!t && !state.hover)) return;
    const before = state.hover?.badge;
    state.hover = t;
    refresh();
    if (t?.badge && t.badge !== before && !state.busy) explainBadge(t.badge);
  };

  return { tap, tapStall, hoverAt, undo, deselect, hud, refresh };
}

export type Controller = ReturnType<typeof createController>;
