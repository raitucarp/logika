import * as THREE from "three";
import { compact, forEach, map } from "lodash-es";
import { burst, floatText, makeMarker, shake, EASE } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { evaluate, flowing, reachOf, sourceById, starsFor, type Tile } from "./rules";
import { explain, explainClash, explainPlot, fill, namesText } from "./notation";
import { tileKey, type SceneHandles } from "./scene";
import { hudItems, unplaced, type SessionState } from "./state";
import { makeFlowMaterial, styleAt, waterSheet } from "./water";
import type { Labels, Spec } from "./types";

interface FlowDeps {
  stage: IsoStage;
  tween: Tweener;
  spec: Spec;
  labels: Labels;
  scene: SceneHandles;
  state: SessionState;
  emit: (e: GameEvent) => void;
  alive: () => boolean;
}

/** Releasing the water: spread, judge every plot, explain mistakes, harvest or drain. */
export function createFlow({ stage, tween, spec, labels, scene, state, emit, alive }: FlowDeps) {
  const { palette } = stage;
  const { topY } = scene.terrain;
  const time = { value: 0 };
  const stopClock = stage.onFrame((dt) => (time.value += dt));
  const marks: THREE.Mesh[] = [];
  const reasons = new Map<string, string>();
  const at3 = (t: Tile, lift: number) => new THREE.Vector3(t[0], topY(t) + lift, t[1]);

  const clearMarks = () => {
    forEach(marks, (m) => {
      m.removeFromParent();
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    });
    marks.length = 0;
    reasons.clear();
  };
  const mark = (t: Tile, text: string, why: string) => {
    reasons.set(tileKey(t), why);
    const ring = makeMarker(palette.soga, 0.46);
    ring.position.copy(at3(t, 0.05));
    stage.root.add(ring);
    marks.push(ring);
    floatText(stage, at3(t, 0.8), text, palette.soga);
  };

  const spread = () =>
    compact(
      map(flowing(spec, state.springs), (s) => {
        const index = spec.sources.findIndex((src) => src.id === s.id);
        const src = sourceById(spec, s.id);
        if (!src || !s.at) return null;
        const material = makeFlowMaterial(styleAt(index).color, palette.water, s.at, src.shape ?? "diamond", time);
        const sheet = new THREE.Mesh(waterSheet(reachOf(spec, src, s.at), topY, 0.04 + index * 0.006), material);
        sheet.renderOrder = 1 + index * 0.1;
        stage.root.add(sheet);
        return { sheet, radius: material.uniforms.uRadius, reach: src.radius };
      })
    );

  const harvest = async () => {
    scene.crops.forEach((c) => burst(stage, at3(c.at, 0.5), palette.gold, 14));
    await tween.wait(1.3);
    if (!alive()) return;
    const stars = starsFor(state.flowsUsed, state.moves, spec.parMoves);
    const vars = { flows: state.flowsUsed, moves: state.moves };
    state.done = true;
    emit({ type: "win", stars, note: fill(state.flowsUsed === 1 ? labels.winNoteFirst : labels.winNote, vars) });
  };

  const run = async () => {
    if (state.busy || state.done) return;
    const waiting = unplaced(spec, state);
    if (waiting.length > 0) {
      emit({ type: "toast", tone: "info", text: fill(labels.toastUnplaced, { names: namesText(map(waiting, "id"), spec, labels) }) });
      return;
    }
    clearMarks();
    Object.assign(state, { busy: true, held: null, flowsUsed: state.flowsUsed + 1 });
    emit({ type: "hud", items: hudItems(spec, state, labels) });
    const sheets = spread();
    await Promise.all(map(sheets, (s) => tween.to(s.radius, { value: s.reach + 0.01 }, 0.45 * (s.reach + 1), EASE.linear)));
    if (!alive()) return;

    const ev = evaluate(spec, state.springs);
    forEach(ev.plots, (p) => {
      const crop = scene.crops.get(tileKey(p.at));
      if (p.ok && crop) {
        burst(stage, at3(p.at, 0.4), palette.gold, 8);
        void tween.to(crop.group.position, { y: topY(p.at) + 0.12 }, 0.18).then(() => tween.to(crop.group.position, { y: topY(p.at) }, 0.3, EASE.outBounce));
      }
      if (!p.ok) mark(p.at, "✗", explainPlot(p, spec, labels));
    });
    forEach(ev.clashes, (c) => forEach(c.tiles, (t) => mark(t, labels.opInter, explainClash(c, spec, labels))));
    if (ev.win) return harvest();

    shake(stage, 0.1, 0.35);
    const why = explain(ev, spec, labels);
    state.lastHappy = ev.happy;
    emit({ type: "toast", tone: "bad", text: why });
    emit({ type: "hud", items: hudItems(spec, state, labels) });
    await tween.wait(1.8);
    if (!alive()) return;
    if (state.flowsUsed >= spec.flows) {
      state.done = true;
      emit({ type: "lose", reason: fill(labels.loseReason, { why }) });
      return;
    }
    await Promise.all(map(sheets, (s) => tween.to(s.radius, { value: -0.5 }, 0.6, EASE.inOutCubic)));
    if (!alive()) return;
    forEach(sheets, (s) => {
      s.sheet.removeFromParent();
      s.sheet.geometry.dispose();
      (s.sheet.material as THREE.Material).dispose();
    });
    state.busy = false;
  };

  /** Why a red-marked tile failed in the last release (shown again on hover). */
  const whyAt = (t: Tile) => reasons.get(tileKey(t));

  return { run, clearMarks, whyAt, dispose: stopClock };
}
