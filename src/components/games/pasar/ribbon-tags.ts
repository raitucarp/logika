import * as THREE from "three";
import { makeTextSprite, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { LOOP_Y } from "./stall";
import { type TagSpot } from "./tags";
import type { Edge } from "./types";
import { curveOf, Entry, LOOP_ARC, LOOP_RADIUS, UP } from "./ribbon-curve";

export type BannedTextFunction = (edge: Edge) => string;

/** What the ribbons showed last. */
interface SeenRibbons {
  key: string;
  keys: Set<string>;
  contract: number;
  ui: number;
}

export interface RibbonTagsContext {
  head: THREE.ConeGeometry;
  anchorOf: (id: string) => THREE.Vector3;
  growing: Set<Entry>;
  bannedText: BannedTextFunction;
  paper: GamePalette["paper"];
  soga: GamePalette["soga"];
  ink: GamePalette["ink"];
  seen: SeenRibbons;
}

export const createRibbonTags = ({
  head,
  anchorOf,
  growing,
  bannedText,
  paper,
  soga,
  ink,
  seen,
}: RibbonTagsContext) => {
  const tipAt = (material: THREE.Material, at: THREE.Vector3, tangent: THREE.Vector3) => {
    const tip = new THREE.Mesh(head, material);
    tip.position.copy(at);
    tip.quaternion.setFromUnitVectors(UP, tangent.normalize());
    return tip;
  };

  const ribbon = (
    edge: Edge,
    material: THREE.Material,
    radius: number,
    data: Record<string, unknown>,
    shouldGrow: boolean
  ) => {
    const holder = pickable(new THREE.Group(), data);
    const [x, y] = edge;
    const isLoop = x === y;
    const curve = isLoop ? null : curveOf(anchorOf(x), anchorOf(y));
    const geometry = isLoop
      ? new THREE.TorusGeometry(LOOP_RADIUS, radius, 6, 40, LOOP_ARC)
      : new THREE.TubeGeometry(curve ?? undefined, 36, radius, 6, false);
    const tube = new THREE.Mesh(geometry, material);
    const base = anchorOf(x).setY(LOOP_Y);
    const tip = isLoop
      ? tipAt(
          material,
          base.clone().add(new THREE.Vector3(Math.cos(LOOP_ARC), 0, -Math.sin(LOOP_ARC)).multiplyScalar(LOOP_RADIUS)),
          new THREE.Vector3(-Math.sin(LOOP_ARC), 0, -Math.cos(LOOP_ARC))
        )
      : tipAt(material, curve?.getPoint(1) ?? base, curve?.getTangent(1) ?? UP.clone());
    if (isLoop) {
      tube.rotation.x = -Math.PI / 2;
      tube.position.copy(base);
    }
    holder.add(tube, tip);
    if (shouldGrow) {
      geometry.setDrawRange(0, 0);
      tip.visible = false;
      growing.add({ geometry, tip, progress: 0 });
    }
    return holder;
  };

  const tag = (edge: Edge): TagSpot => {
    const sprite = makeTextSprite(bannedText(edge), {
      color: paper,
      background: soga,
      border: ink,
      size: 0.4 * seen.ui,
    });
    sprite.renderOrder = 6;
    sprite.material.depthTest = false;
    return {
      sprite,
      path: edge[0] === edge[1] ? null : curveOf(anchorOf(edge[0]), anchorOf(edge[1])),
      at: anchorOf(edge[0]).setY(LOOP_Y + 0.1),
    };
  };

  return { ribbon, tag };
};
