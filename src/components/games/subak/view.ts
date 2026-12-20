import * as THREE from "three";
import { constant, forEach, map } from "lodash-es";
import { match } from "ts-pattern";
import { makePulseMaterial, baseScaleOf } from "../engine";
import type { IsometricStage } from "../engine";
import { canPlace } from "./rules";
import { reachOf, sameTile, type Tile } from "./board-tiles";
import { tileKey, type SceneHandles } from "./scene";
import { springOf, type SessionState } from "./state";
import { reachRings, ringRadius, styleAt } from "./water";
import type { Specification, SourceSpecification } from "./types";

interface Layer {
  id: string;
  index: number;
  outline: THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
  preview: THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
  keys: { outline: string; preview: string };
  target: THREE.Vector3;
}

interface EnlargeHoveredBadgeInput {
  at: Tile;
  badge: THREE.Sprite;
}

interface EaseLayerInput {
  id: string;
  target: THREE.Vector3;
}

const HOVER_GROW = 1.4;

/**
 * Keeps the diorama in step with the session state: shrine positions (eased),
 * reach outlines of placed springs, the pulsing preview of a lifted spring,
 * the hover/cursor markers and the enlarged badge of the hovered plot.
 */
export function createView(stage: IsometricStage, specification: Specification, scene: SceneHandles) {
  const { terrain, traySlot, shrines, crops } = scene;
  const { sources } = specification;
  const { palette, root } = stage;
  const { topY } = terrain;
  const layer = (material: THREE.Material, order: number) => {
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
    mesh.renderOrder = order;
    mesh.visible = false;
    root.add(mesh);
    return mesh;
  };
  const createLayer = ({ id }: SourceSpecification, index: number) => ({
    id,
    index,
    outline: layer(
      new THREE.MeshBasicMaterial({ color: styleAt(index).color, transparent: true, opacity: 0.85, depthWrite: false }),
      3
    ),
    preview: layer(makePulseMaterial(styleAt(index).color), 4),
    keys: { outline: "", preview: "" },
    target: new THREE.Vector3(),
  });
  const layers = map(sources, createLayer);

  const rebuild = (mesh: THREE.Mesh, index: number, at: Tile) => {
    mesh.geometry.dispose();
    mesh.geometry = reachRings(
      reachOf(specification, sources[index], at),
      topY,
      styleAt(index),
      ringRadius(index),
      0.025 + index * 0.004
    );
  };
  const tilePosition = (tile: Tile) => new THREE.Vector3(tile[0], topY(tile), tile[1]);

  const synchronize = (state: SessionState) => {
    const synchronizeLayer = (layer: Layer) => {
      const { id, keys, index, target } = layer;
      const spring = springOf(state, id);
      if (!spring) return;
      const isHeld = state.held === id;
      const outlineKey = spring.at && spring.open && !isHeld ? tileKey(spring.at) : "";
      if (outlineKey && outlineKey !== keys.outline && spring.at) rebuild(layer.outline, index, spring.at);
      keys.outline = outlineKey || keys.outline;
      layer.outline.visible = !!outlineKey;
      const previewAt = isHeld ? (state.hover ?? spring.at) : null;
      const previewKey = previewAt ? tileKey(previewAt) : "";
      if (previewAt && previewKey !== keys.preview) rebuild(layer.preview, index, previewAt);
      keys.preview = previewKey || keys.preview;
      layer.preview.visible = !!previewAt;
      const spot = isHeld ? previewAt : spring.at;
      target.copy(spot ? tilePosition(spot) : traySlot(id)).add(new THREE.Vector3(0, isHeld ? 0.4 : 0, 0));
      shrines.get(id)?.setOpen(spring.open);
    };
    forEach(layers, synchronizeLayer);

    const { hover } = state;
    scene.hover.visible = !!hover;
    if (hover) {
      scene.hover.position.copy(tilePosition(hover)).setY(topY(hover) + 0.03);
      const isOk =
        !state.held ||
        canPlace(specification, state.springs, state.held, hover) ||
        sameTile(springOf(state, state.held)?.at ?? null, hover);
      const whenHasHeld = () => (isOk ? palette.sage : palette.soga);
      scene.hover.material.uniforms.uColor.value.set(
        match(state).when(constant(state.held), whenHasHeld).otherwise(constant(palette.ink))
      );
    }
    const enlargeHoveredBadge = ({ at, badge }: EnlargeHoveredBadgeInput) => {
      const isBig = !!hover && sameTile(hover, at);
      badge.scale.copy(baseScaleOf(badge)).multiplyScalar(isBig ? HOVER_GROW : 1);
      badge.renderOrder = isBig ? 7 : 5;
    };
    crops.forEach(enlargeHoveredBadge);
  };

  /** Eases shrines toward their targets and lets a lifted spring bob. */
  const tick = (deltaSeconds: number, elapsed: number, state: SessionState) => {
    const easeLayer = ({ id, target }: EaseLayerInput) => {
      const group = shrines.get(id)?.group;
      if (!group) return;
      const bob = state.held === id ? Math.sin(elapsed * 5) * 0.06 : 0;
      group.position.lerp(target.clone().setY(target.y + bob), Math.min(1, deltaSeconds * 12));
    };
    return forEach(layers, easeLayer);
  };

  /** Snap shrines to their targets (first frame of a level). */
  const snap = () => {
    const copyPosition = ({ id, target }: EaseLayerInput) => shrines.get(id)?.group.position.copy(target);
    return forEach(layers, copyPosition);
  };

  return { synchronize, tick, snap };
}

export type View = ReturnType<typeof createView>;
