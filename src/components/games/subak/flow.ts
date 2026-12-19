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
  readonly stage: IsoStage;
  readonly tween: Tweener;
  readonly spec: Spec;
  readonly labels: Labels;
  readonly scene: SceneHandles;
  readonly state: SessionState;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly alive: () => boolean;
}

/** Releasing the water: spread, judge every plot, explain mistakes, harvest or drain. */
export function createFlow({ stage, tween, spec, labels, scene, state, emit, alive }: FlowDeps) {
  const { palette } = stage;
  const { topY } = scene.terrain;
  const time = { value: 0 };
  const stopClock = stage.onFrame((deltaSeconds) => (time.value += deltaSeconds));
  const marks = new Set<THREE.Mesh<THREE.BufferGeometry, THREE.Material>>();
  const reasons = new Map<string, string>();
  const at3 = (tile: Tile, lift: number) => new THREE.Vector3(tile[0], topY(tile) + lift, tile[1]);

  const clearMarks = () => {
    marks.forEach((mark) => {
      mark.removeFromParent();
      mark.geometry.dispose();
      mark.material.dispose();
    });
    marks.clear();
    reasons.clear();
  };
  const mark = (tile: Tile, text: string, why: string) => {
    reasons.set(tileKey(tile), why);
    const ring = makeMarker(palette.soga, 0.46);
    ring.position.copy(at3(tile, 0.05));
    stage.root.add(ring);
    marks.add(ring);
    floatText(stage, at3(tile, 0.8), text, palette.soga);
  };

  const spread = () =>
    compact(
      map(flowing(spec, state.springs), ({ id, at }) => {
        const index = spec.sources.findIndex((source) => source.id === id);
        const ownSource = sourceById(spec, id);
        if (!ownSource || !at) return null;
        const material = makeFlowMaterial(styleAt(index).color, palette.water, at, ownSource.shape ?? "diamond", time);
        const sheet = new THREE.Mesh(waterSheet(reachOf(spec, ownSource, at), topY, 0.04 + index * 0.006), material);
        sheet.renderOrder = 1 + index * 0.1;
        stage.root.add(sheet);
        return { sheet, radius: material.uniforms.uRadius, reach: ownSource.radius };
      })
    );

  const harvest = async () => {
    scene.crops.forEach(({ at }) => burst(stage, at3(at, 0.5), palette.gold, 14));
    await tween.wait(1.3);
    if (!alive()) return;
    const stars = starsFor(state.flowsUsed, state.moves, spec.parMoves);
    const vars = { flows: state.flowsUsed, moves: state.moves };
    state.isDone = true;
    emit({ type: "win", stars, note: fill(state.flowsUsed === 1 ? labels.winNoteFirst : labels.winNote, vars) });
  };

  const run = async () => {
    if (state.isBusy || state.isDone) return;
    const waiting = unplaced(spec, state);
    if (waiting.length > 0) {
      emit({ type: "toast", tone: "info", text: fill(labels.toastUnplaced, { names: namesText(map(waiting, "id"), spec, labels) }) });
      return;
    }
    clearMarks();
    Object.assign(state, { isBusy: true, held: null, flowsUsed: state.flowsUsed + 1 });
    emit({ type: "hud", items: hudItems(spec, state, labels) });
    const sheets = spread();
    await Promise.all(map(sheets, ({ radius, reach }) => tween.to(radius, { value: reach + 0.01 }, 0.45 * (reach + 1), EASE.linear)));
    if (!alive()) return;

    const gameEvent = evaluate(spec, state.springs);
    forEach(gameEvent.plots, (plotResult) => {
      const { at, isOk } = plotResult;
      const crop = scene.crops.get(tileKey(at));
      if (isOk && crop) {
        burst(stage, at3(at, 0.4), palette.gold, 8);
        void tween.to(crop.group.position, { y: topY(at) + 0.12 }, 0.18).then(() => tween.to(crop.group.position, { y: topY(at) }, 0.3, EASE.outBounce));
      }
      if (!isOk) mark(at, "✗", explainPlot(plotResult, spec, labels));
    });
    forEach(gameEvent.clashes, (clash) => forEach(clash.tiles, (tile) => mark(tile, labels.opInter, explainClash(clash, spec, labels))));
    if (gameEvent.isWin) return harvest();

    shake(stage, 0.1, 0.35);
    const why = explain(gameEvent, spec, labels);
    state.lastHappy = gameEvent.happy;
    emit({ type: "toast", tone: "bad", text: why });
    emit({ type: "hud", items: hudItems(spec, state, labels) });
    await tween.wait(1.8);
    if (!alive()) return;
    if (state.flowsUsed >= spec.flows) {
      state.isDone = true;
      emit({ type: "lose", reason: fill(labels.loseReason, { why }) });
      return;
    }
    await Promise.all(map(sheets, ({ radius }) => tween.to(radius, { value: -0.5 }, 0.6, EASE.inOutCubic)));
    if (!alive()) return;
    forEach(sheets, ({ sheet }) => {
      sheet.removeFromParent();
      sheet.geometry.dispose();
      sheet.material.dispose();
    });
    state.isBusy = false;
  };

  /** Why a red-marked tile failed in the last release (shown again on hover). */
  const whyAt = (tile: Tile) => reasons.get(tileKey(tile));

  return { run, clearMarks, whyAt, dispose: stopClock };
}
