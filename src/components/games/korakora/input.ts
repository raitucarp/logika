import * as THREE from "three";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Berthing } from "./berthing";
import type { Flow } from "./flow";
import type { Judging } from "./judging";
import type { Ruling } from "./ruling";
import { totalSlots } from "./slots";
import { sameTarget, type SessionState, type Target } from "./state";
import type { Labels, Spec } from "./types";

/** Is the object and every ancestor visible? (The picker only checks the hit mesh itself.) */
const shownChain = (o: THREE.Object3D | null): boolean => !o || (o.visible && shownChain(o.parent));

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => () => {
  fn();
  return true;
};

export interface InputDeps {
  stage: IsoStage;
  spec: Spec;
  labels: Labels;
  state: SessionState;
  flow: Flow;
  berthing: Berthing;
  ruling: Ruling;
  judging: Judging;
  width: () => number;
  plaqueIds: () => string[];
  onHover: () => void;
}

/**
 * Maps pointer and keyboard input to the actions. Keys: the arrow keys turn
 * the window of slots, Escape drops the selected boat, and the digits 1–9
 * press the plaques in order (rule cards, verdicts, chain buttons).
 */
export function createInput(d: InputDeps) {
  const { stage, spec, labels, state, flow, berthing, ruling, judging } = d;

  const targetAt = (p: StagePointer): Target | null => {
    const hit = stage.pick(p.clientX, p.clientY);
    if (!hit || !shownChain(hit)) return null;
    const u = hit.userData;
    return u.boat || u.berth || u.plaque || u.page ? { boat: u.boat, berth: u.berth, plaque: u.plaque, page: u.page } : null;
  };

  const page = (dir: -1 | 1) => {
    if (state.done) return;
    const max = Math.max(0, totalSlots(spec) - d.width());
    state.offset = Math.min(max, Math.max(0, state.offset + dir * Math.max(1, d.width() - 1)));
    flow.sync();
  };

  const plaque = (id: string) =>
    match(flow.step())
      .with({ kind: "plan" }, () => (id === "claim" ? berthing.claim() : undefined))
      .with({ kind: "rule" }, () => (id === "claim" ? ruling.claim() : ruling.choose(Number(id.slice(5)))))
      .otherwise(() => judging.press(id));

  const tap = (t: Target | null) => {
    if (!t) return;
    if (t.page) return page(t.page);
    if (t.plaque) return plaque(t.plaque);
    const step = flow.step();
    if (step.kind !== "plan") return flow.idle() ? flow.toast(labels.boatIdle, "info") : undefined;
    if (t.boat) return berthing.clickBoat(t.boat.isle, t.boat.id);
    if (t.berth?.id) return berthing.clickBerth(t.berth.isle, t.berth.id);
  };

  const onPointer = (p: StagePointer) => {
    if (state.done) return;
    const t = targetAt(p);
    match(p.kind)
      .with("move", () => {
        if (sameTarget(t, state.hover) || (!t && !state.hover)) return;
        state.hover = t;
        d.onHover();
      })
      .with("down", () => tap(t))
      .with("up", () => undefined)
      .exhaustive();
  };

  const onKey = (key: string) => {
    if (state.done) return false;
    return match(key)
      .when((k) => /^[1-9]$/.test(k) && Number(k) <= d.plaqueIds().length, (k) => handled(() => plaque(d.plaqueIds()[Number(k) - 1]))())
      .with("ArrowLeft", handled(() => page(-1)))
      .with("ArrowRight", handled(() => page(1)))
      .with("Escape", handled(() => {
        state.selected = null;
        flow.sync();
      }))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
