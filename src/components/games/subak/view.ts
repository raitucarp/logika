import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { makePulseMaterial } from "../engine";
import type { IsoStage } from "../engine";
import { canPlace, reachOf, sameTile, type Tile } from "./rules";
import { LABEL_BIG, LABEL_SMALL, tileKey, type SceneHandles } from "./scene";
import { springOf, type SessionState } from "./state";
import { reachRings, ringRadius, styleAt } from "./water";
import type { Spec } from "./types";

/**
 * Keeps the diorama in step with the session state: shrine positions (eased),
 * reach outlines of placed springs, the pulsing preview of a lifted spring,
 * the hover/cursor markers and the enlarged label of the hovered plot.
 */
export function createView(stage: IsoStage, spec: Spec, scene: SceneHandles) {
  const { palette } = stage;
  const { topY } = scene.terrain;
  const layer = (material: THREE.Material, order: number) => {
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
    mesh.renderOrder = order;
    mesh.visible = false;
    stage.root.add(mesh);
    return mesh;
  };
  const layers = map(spec.sources, (s, i) => ({
    id: s.id,
    index: i,
    outline: layer(new THREE.MeshBasicMaterial({ color: styleAt(i).color, transparent: true, opacity: 0.85, depthWrite: false }), 3),
    preview: layer(makePulseMaterial(styleAt(i).color), 4),
    keys: { outline: "", preview: "" },
    target: new THREE.Vector3(),
  }));

  const rebuild = (mesh: THREE.Mesh, index: number, at: Tile) => {
    mesh.geometry.dispose();
    mesh.geometry = reachRings(reachOf(spec, spec.sources[index], at), topY, styleAt(index), ringRadius(index), 0.025 + index * 0.004);
  };
  const tilePos = (t: Tile) => new THREE.Vector3(t[0], topY(t), t[1]);

  const sync = (state: SessionState) => {
    forEach(layers, (l) => {
      const spring = springOf(state, l.id);
      if (!spring) return;
      const held = state.held === l.id;
      const outlineKey = spring.at && spring.open && !held ? tileKey(spring.at) : "";
      if (outlineKey && outlineKey !== l.keys.outline && spring.at) rebuild(l.outline, l.index, spring.at);
      l.keys.outline = outlineKey || l.keys.outline;
      l.outline.visible = !!outlineKey;
      const previewAt = held ? (state.hover ?? spring.at) : null;
      const previewKey = previewAt ? tileKey(previewAt) : "";
      if (previewAt && previewKey !== l.keys.preview) rebuild(l.preview, l.index, previewAt);
      l.keys.preview = previewKey || l.keys.preview;
      l.preview.visible = !!previewAt;
      const spot = held ? previewAt : spring.at;
      l.target.copy(spot ? tilePos(spot) : scene.traySlot(l.id)).add(new THREE.Vector3(0, held ? 0.4 : 0, 0));
      scene.shrines.get(l.id)?.setOpen(spring.open);
    });

    const hover = state.hover;
    scene.hover.visible = !!hover;
    if (hover) {
      scene.hover.position.copy(tilePos(hover)).setY(topY(hover) + 0.03);
      const ok = !state.held || canPlace(spec, state.springs, state.held, hover) || sameTile(springOf(state, state.held)?.at ?? null, hover);
      (scene.hover.material as THREE.ShaderMaterial).uniforms.uColor.value.set(state.held ? (ok ? palette.sage : palette.soga) : palette.ink);
    }
    scene.crops.forEach((c) => {
      const big = !!hover && sameTile(hover, c.at);
      forEach([c.label, c.badge], (s) => {
        s.scale.copy(s.userData.base as THREE.Vector3).multiplyScalar(big ? LABEL_BIG / LABEL_SMALL : 1);
        s.renderOrder = big ? 7 : 5;
      });
    });
  };

  /** Eases shrines toward their targets and lets a lifted spring bob. */
  const tick = (dt: number, elapsed: number, state: SessionState) =>
    forEach(layers, (l) => {
      const group = scene.shrines.get(l.id)?.group;
      if (!group) return;
      const bob = state.held === l.id ? Math.sin(elapsed * 5) * 0.06 : 0;
      group.position.lerp(l.target.clone().setY(l.target.y + bob), Math.min(1, dt * 12));
    });

  /** Snap shrines to their targets (first frame of a level). */
  const snap = () => forEach(layers, (l) => scene.shrines.get(l.id)?.group.position.copy(l.target));

  return { sync, tick, snap };
}

export type View = ReturnType<typeof createView>;
