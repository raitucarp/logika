import * as THREE from "three";
import { makeTextSprite } from "../engine";

export interface RescaleSignInput {
  sprite: THREE.Sprite;
  base: THREE.Vector3;
}

/**
 * A harbour island: sand ring, grass top, a stilt warehouse with a pyramid
 * roof, a palm, its spice on the jetty, a spring well when it has one, its
 * name above (or below, when a neighbour sits behind it) and a tag that says
 * what it sells. A low invisible column makes the island easy to click; the
 * signs are clickable too.
 */
export const SAND = "#e5cf9c";

export const GRASS = "#9fb57a";

export const WOOD = "#a8743f";

/** Screen offsets: the name centre above the island, the island top (roof) and its front edge. */
export const NAME_UP = 1.1;

export const ROOF_UP = 0.62;

export const FRONT_DOWN = 0.36;

/** Names shrink a little on tall screens, where the sea is narrow. */
export const TALL_NAME = 0.85;

type SetVertexFlagState = "in" | "out" | "hide";

export interface HarbourView {
  readonly id: string;
  readonly group: THREE.Group;
  readonly setSelected: (isOn: boolean) => void;
  readonly setVertexFlag: (state: SetVertexFlagState) => void;
  /** Resizes the signs for a text scale and hangs them above or below the island. */
  readonly setUi: (ui: number, isBelow: boolean, shift?: number, isTallScreen?: boolean) => void;
  /** The name and tag lines, and the V flags (shown in the ledger-copying task only), for placement checks. */
  readonly signs: () => THREE.Sprite[];
  readonly flags: THREE.Sprite[];
  readonly tick: (elapsed: number, index: number) => void;
}

/** Invisible but raycastable volume (the picker skips only `visible = false`). */
export const hitVolume = (radius: number, height: number) => {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, 12),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
  );
  mesh.position.y = height / 2;
  return mesh;
};

export const tag = (text: string, color: string, background: string, border: string, size: number) => {
  const sprite = makeTextSprite(text, { color, background, border, size });
  sprite.material.depthTest = false;
  sprite.renderOrder = 7;
  return sprite;
};

/** World height per screen unit upwards (the camera foreshortens verticals). */
export const UPW = Math.sqrt(6) / 2;

export const createSign = (sprite: THREE.Sprite) => ({ sprite, base: sprite.scale.clone() });
