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
  readonly stage: IsoStage;
  readonly spec: Spec;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly view: View;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly flow: { readonly check: () => unknown; readonly reject: () => unknown };
}

/** Player actions: pick a stall, lay or roll up ribbons, undo, read badges, call the inspector, reject a contract. */
export function createController({ stage, spec, labels, state, view, emit, flow }: ControllerDeps) {
  const toast = (text: string, tone: "good" | "bad" | "info" = "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(spec, state, labels) });
  const refresh = () => view.sync(state);
  const idle = () => !state.isBusy && !state.isDone;
  const contract = () => contractOf(spec, state);

  /** Any change on the water wipes the stamps of the last inspection. */
  const changed = () => {
    Object.assign(state, { stamps: {}, reasons: {} });
    hud();
    refresh();
  };

  const vars = (edge: Edge) => ({ e: arrow(edge), x: edge[0], y: edge[1], left: contract().budget - state.laid.length });

  const toggle = (edge: Edge) => {
    const contractSpec = contract();
    const isOn = hasEdge(state.laid, edge);
    const outcome = match({ isFixed: isFixed(contractSpec, edge), isOn, isBanned: isBanned(contractSpec, edge), isFull: state.laid.length >= contractSpec.budget })
      .with({ isFixed: true }, () => "fixed" as const)
      .with({ isOn: true }, () => "remove" as const)
      .with({ isBanned: true }, () => "banned" as const)
      .with({ isFull: true }, () => "full" as const)
      .otherwise(() => "add" as const);
    match(outcome)
      .with("fixed", () => toast(fill(labels.toastFixed, vars(edge))))
      .with("banned", () => toast(fill(labels.toastBanned, vars(edge)), "bad"))
      .with("full", () => {
        shake(stage, 0.06, 0.25);
        toast(fill(labels.toastNoRibbon, vars(edge)), "bad");
      })
      .with("remove", () => {
        Object.assign(state, { laid: reject(state.laid, (candidateEdge) => sameEdge(candidateEdge, edge)), history: reject(state.history, (candidateEdge) => sameEdge(candidateEdge, edge)) });
        toast(fill(labels.toastRemove, vars(edge)));
      })
      .with("add", () => {
        Object.assign(state, { laid: [...state.laid, edge], history: [...state.history, edge] });
        toast(fill(edge[0] === edge[1] ? labels.toastAddLoop : labels.toastAdd, vars(edge)), "good");
      })
      .exhaustive();
    if (outcome === "add" || outcome === "remove") changed();
  };

  /** First click picks where a ribbon starts; the second lays (or rolls up) the ribbon to that stall. */
  const tapStall = (id: string) => {
    if (!idle()) return;
    const { from } = state;
    state.from = from ? null : id;
    if (from) toggle([from, id]);
    else toast(fill(labels.toastFrom, { x: id }));
    hud();
    refresh();
  };

  const edgeOf = (key: string): Edge | undefined => find([...(contract().fixed ?? []), ...state.laid], (edge) => edgeKey(edge) === key);

  const tapEdge = (key: string) => {
    const edge = edgeOf(key);
    if (!idle() || !edge) return;
    state.from = null;
    toggle(edge);
  };

  const tapGhost = (key: string) => {
    const [x, y] = key.split(">");
    if (!idle() || !x || !y) return;
    state.from = null;
    toggle([x, y]);
  };

  const undo = () => {
    const edge = last(state.history);
    if (!idle()) return;
    if (!edge) return toast(labels.toastUndoEmpty);
    toggle(edge);
  };

  const explainBadge = (prop: Prop) => toast(state.reasons[prop] ?? badge(labels, "def", prop), state.reasons[prop] ? "bad" : "info");

  const deselect = () => {
    if (!state.from) return;
    state.from = null;
    hud();
    refresh();
  };

  /** One click (or key) on whatever is under it. */
  const tap = (target: Target | null) => {
    if (state.isDone) return;
    match(target ?? {})
      .with({ stall: P.string }, ({ stall }) => tapStall(stall))
      .with({ edge: P.string }, ({ edge }) => tapEdge(edge))
      .with({ ghost: P.string }, ({ ghost }) => tapGhost(ghost))
      .with({ badge: P.string }, ({ badge: b }) => explainBadge(b))
      .with({ action: "check" }, () => idle() && flow.check())
      .with({ action: "reject" }, () => idle() && flow.reject())
      .otherwise(deselect);
  };

  /** Hover moves the marker; reaching a badge explains it (or repeats why it failed). */
  const hoverAt = (target: Target | null) => {
    if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
    const before = state.hover?.badge;
    state.hover = target;
    refresh();
    if (target?.badge && target.badge !== before && !state.isBusy) explainBadge(target.badge);
  };

  return { tap, tapStall, hoverAt, undo, deselect, hud, refresh };
}

export type Controller = ReturnType<typeof createController>;
