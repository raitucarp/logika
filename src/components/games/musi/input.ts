import * as THREE from "three";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import type { Flow } from "./flow";
import type { SessionState } from "./state";
import type { BankId } from "./types";

/** Is the object and every ancestor visible? (The picker only checks the hit mesh itself.) */
const shownChain = (o: THREE.Object3D | null): boolean => !o || (o.visible && shownChain(o.parent));

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => () => {
  fn();
  return true;
};

export interface InputDeps {
  stage: IsoStage;
  state: SessionState;
  flow: Flow;
  actions: Actions;
  plaqueIds: () => string[];
  press: (id: string) => void;
  onHover: () => void;
}

/**
 * Maps pointer and keyboard input to the actions. A click on a plaque pulls
 * that lever (or uses that tool, or gives that answer); a click on a raft
 * explains its record. The digits 1–9 press the plaques in order.
 */
export function createInput(d: InputDeps) {
  const { stage, state, flow, actions } = d;

  const targetAt = (p: StagePointer): string | null => {
    const hit = stage.pick(p.clientX, p.clientY);
    if (!hit || !shownChain(hit)) return null;
    const u = hit.userData;
    return typeof u.plaque === "string" ? u.plaque : typeof u.raft === "string" ? `raft:${u.raft}` : null;
  };

  const plaque = (id: string) => {
    if (!flow.idle()) return;
    d.press(id);
    const [kind, arg] = id.split(":");
    match(kind)
      .with("move", () => actions.lever(Number(arg)))
      .with("tr", () => actions.booth())
      .with("forget", () => actions.glasses())
      .with("claim", () => actions.claim())
      .with("ask", () => actions.answer(Number(arg)))
      .with("repeat", () => actions.repeat())
      .otherwise(() => undefined);
  };

  const tap = (t: string | null) => {
    if (!t) return;
    if (t.startsWith("raft:")) return flow.idle() ? actions.raftInfo(t.slice(5) as BankId) : undefined;
    plaque(t);
  };

  const onPointer = (p: StagePointer) => {
    if (state.done) return;
    const t = targetAt(p);
    match(p.kind)
      .with("move", () => {
        if (t === state.hover) return;
        state.hover = t;
        d.onHover();
      })
      .with("down", () => tap(t))
      .with("up", () => undefined)
      .exhaustive();
  };

  const onKey = (key: string) => {
    if (state.done) return false;
    const ids = d.plaqueIds();
    return match(key)
      .when((k) => /^[1-9]$/.test(k) && Number(k) <= ids.length, (k) => handled(() => plaque(ids[Number(k) - 1]))())
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
