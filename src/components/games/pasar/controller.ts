import { find, last } from "lodash-es";
import { P, match } from "ts-pattern";
import { edgeKey } from "./edges";
import { contractOf, hudItems, sameTarget, type Target } from "./state";
import { badge, fill } from "./text";
import type { Edge, Prop } from "./types";
import type { ToastTone } from "../engine/types";
import type { ControllerDependencies } from "./ribbon-toggle";
import { createRibbonToggle } from "./ribbon-toggle";

interface WhenWithStallInput {
  stall: string;
}

interface WhenWithEdgeInput {
  edge: string;
}

interface WhenWithGhostInput {
  ghost: string;
}

interface WhenWithBadgeInput {
  badge: "reflexive" | "symmetric" | "transitive" | "antisymmetric" | "connected" | "irreflexive" | "asymmetric";
}

/** Player actions: pick a stall, lay or roll up ribbons, undo, read badges, call the inspector, reject a contract. */
export function createController({ stage, specification, labels, state, view, emit, flow }: ControllerDependencies) {
  const toast = (text: string, tone: ToastTone = "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(specification, state, labels) });
  const refresh = () => view.synchronize(state);
  const idle = () => !state.isBusy && !state.isDone;
  const contract = () => contractOf(specification, state);

  /** Any change on the water wipes the stamps of the last inspection. */
  const changed = () => {
    Object.assign(state, { stamps: {}, reasons: {} });
    hud();
    refresh();
  };
  const { toggle } = createRibbonToggle({ contract, state, toast, labels, stage, changed });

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

  const edgeOf = (key: string): Edge | undefined => {
    const isEdgeKeyOfKey = (edge: Edge) => edgeKey(edge) === key;
    return find([...(contract().fixed ?? []), ...state.laid], isEdgeKeyOfKey);
  };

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

  const explainBadge = (prop: Prop) =>
    toast(state.reasons[prop] ?? badge(labels, "def", prop), state.reasons[prop] ? "bad" : "info");

  const deselect = () => {
    if (!state.from) return;
    state.from = null;
    hud();
    refresh();
  };

  /** One click (or key) on whatever is under it. */
  const tap = (target: Target | null) => {
    if (state.isDone) return;
    const whenWithStall = ({ stall }: WhenWithStallInput) => tapStall(stall);
    const whenWithEdge = ({ edge }: WhenWithEdgeInput) => tapEdge(edge);
    const whenWithGhost = ({ ghost }: WhenWithGhostInput) => tapGhost(ghost);
    const whenWithBadge = ({ badge }: WhenWithBadgeInput) => explainBadge(badge);
    const whenCheck = () => idle() && flow.check();
    const whenReject = () => idle() && flow.reject();
    match(target ?? {})
      .with({ stall: P.string }, whenWithStall)
      .with({ edge: P.string }, whenWithEdge)
      .with({ ghost: P.string }, whenWithGhost)
      .with({ badge: P.string }, whenWithBadge)
      .with({ action: "check" }, whenCheck)
      .with({ action: "reject" }, whenReject)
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
