import * as THREE from "three";
import { compact, forEach, map } from "lodash-es";
import { burst, floatText, makeMarker, shake, EASE } from "../engine";
import { evaluate, flowing, sourceById, starsFor } from "./rules";
import { reachOf, type Tile } from "./board-tiles";
import { explain, explainClash, explainPlot, fill, namesText } from "./notation";
import { tileKey } from "./scene";
import { hudItems, unplaced } from "./state";
import { makeFlowMaterial, styleAt, waterSheet } from "./water";
import type { SourceSpecification } from "./types";
import type { Clash, PlotResult, SpringState } from "./rules";
import type {
  BurstOverCropInput,
  DrainSheetInput,
  FlowDependencies,
  RemoveSheetInput,
  SpreadSheetInput,
} from "./flow-types";

const removeMark = (mark: THREE.Mesh<THREE.BufferGeometry, THREE.Material>) => {
  mark.removeFromParent();
  mark.geometry.dispose();
  mark.material.dispose();
};
const removeSheet = ({ sheet }: RemoveSheetInput) => {
  sheet.removeFromParent();
  sheet.geometry.dispose();
  sheet.material.dispose();
};

/** Releasing the water: spread, judge every plot, explain mistakes, harvest or drain. */
export function createFlow({ stage, tween, specification, labels, scene, state, emit, alive }: FlowDependencies) {
  const { palette } = stage;
  const { topY } = scene.terrain;
  const time = { value: 0 };
  const advanceWaterClock = (deltaSeconds: number) => (time.value += deltaSeconds);
  const stopClock = stage.onFrame(advanceWaterClock);
  const marks = new Set<THREE.Mesh<THREE.BufferGeometry, THREE.Material>>();
  const reasons = new Map<string, string>();
  const at3 = (tile: Tile, lift: number) => new THREE.Vector3(tile[0], topY(tile) + lift, tile[1]);

  const clearMarks = () => {
    marks.forEach(removeMark);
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

  const spread = () => {
    const createWaterSheet = ({ id, at }: SpringState) => {
      const isOwnSource = (source: SourceSpecification) => source.id === id;
      const index = specification.sources.findIndex(isOwnSource);
      const ownSource = sourceById(specification, id);
      if (!ownSource || !at) return null;
      const material = makeFlowMaterial(styleAt(index).color, palette.water, at, ownSource.shape ?? "diamond", time);
      const sheet = new THREE.Mesh(
        waterSheet(reachOf(specification, ownSource, at), topY, 0.04 + index * 0.006),
        material
      );
      sheet.renderOrder = 1 + index * 0.1;
      stage.root.add(sheet);
      return { sheet, radius: material.uniforms.uRadius, reach: ownSource.radius };
    };
    return compact(map(flowing(specification, state.springs), createWaterSheet));
  };

  const harvest = async () => {
    const burstOverCrop = ({ at }: BurstOverCropInput) => burst(stage, at3(at, 0.5), palette.gold, 14);
    scene.crops.forEach(burstOverCrop);
    await tween.wait(1.3);
    if (!alive()) return;
    const stars = starsFor(state.flowsUsed, state.moves, specification.parMoves);
    const variables = { flows: state.flowsUsed, moves: state.moves };
    state.isDone = true;
    emit({ type: "win", stars, note: fill(state.flowsUsed === 1 ? labels.winNoteFirst : labels.winNote, variables) });
  };

  const run = async () => {
    if (state.isBusy || state.isDone) return;
    const waiting = unplaced(specification, state);
    if (waiting.length > 0) {
      emit({
        type: "toast",
        tone: "info",
        text: fill(labels.toastUnplaced, { names: namesText(map(waiting, "id"), specification, labels) }),
      });
      return;
    }
    clearMarks();
    Object.assign(state, { isBusy: true, held: null, flowsUsed: state.flowsUsed + 1 });
    emit({ type: "hud", items: hudItems(specification, state, labels) });
    const sheets = spread();
    const spreadSheet = ({ radius, reach }: SpreadSheetInput) =>
      tween.to(radius, { value: reach + 0.01 }, 0.45 * (reach + 1), EASE.linear);
    await Promise.all(map(sheets, spreadSheet));
    if (!alive()) return;

    const gameEvent = evaluate(specification, state.springs);
    const showPlotResult = (plotResult: PlotResult) => {
      const { at, isOk } = plotResult;
      const crop = scene.crops.get(tileKey(at));
      if (isOk && crop) {
        burst(stage, at3(at, 0.4), palette.gold, 8);
        const dropCropBack = () => tween.to(crop.group.position, { y: topY(at) }, 0.3, EASE.outBounce);
        void tween.to(crop.group.position, { y: topY(at) + 0.12 }, 0.18).then(dropCropBack);
      }
      if (!isOk) mark(at, "✗", explainPlot(plotResult, specification, labels));
    };
    forEach(gameEvent.plots, showPlotResult);
    const markClash = (clash: Clash) => {
      const markTile = (tile: Tile) => mark(tile, labels.operationInter, explainClash(clash, specification, labels));
      return forEach(clash.tiles, markTile);
    };
    forEach(gameEvent.clashes, markClash);
    if (gameEvent.isWin) return harvest();

    shake(stage, 0.1, 0.35);
    const why = explain(gameEvent, specification, labels);
    state.lastHappy = gameEvent.happy;
    emit({ type: "toast", tone: "bad", text: why });
    emit({ type: "hud", items: hudItems(specification, state, labels) });
    await tween.wait(1.8);
    if (!alive()) return;
    if (state.flowsUsed >= specification.flows) {
      state.isDone = true;
      emit({ type: "lose", reason: fill(labels.loseReason, { why }) });
      return;
    }
    const drainSheet = ({ radius }: DrainSheetInput) => tween.to(radius, { value: -0.5 }, 0.6, EASE.inOutCubic);
    await Promise.all(map(sheets, drainSheet));
    if (!alive()) return;
    forEach(sheets, removeSheet);
    state.isBusy = false;
  };

  /** Why a red-marked tile failed in the last release (shown again on hover). */
  const whyAt = (tile: Tile) => reasons.get(tileKey(tile));

  return { run, clearMarks, whyAt, dispose: stopClock };
}
