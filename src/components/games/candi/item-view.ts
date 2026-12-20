import * as THREE from "three";
import { includes, map } from "lodash-es";
import { TOKEN_KINDS, makeRisoMaterial, makeTextSprite, makeToken, shadowed } from "../engine";
import type { GamePalette, TokenKind } from "../engine";
import type { LookKind } from "./framing";
import { isPouch, pouchContents } from "./rules";
import { itemName } from "./text";
import type { CandiLabels, ItemKey } from "./types";

export const WOVEN = "#c49a62";
const MATERIAL = "#d8c39a";

export const asKind = (key: string): TokenKind => (includes(TOKEN_KINDS, key) ? (key as TokenKind) : "pala");

const disposeMaterialTexture = (material: THREE.Material) => {
  if (material instanceof THREE.SpriteMaterial) material.map?.dispose();
  material.dispose();
};
const disposeNode = (child: THREE.Object3D) => {
  if (child instanceof THREE.Mesh || child instanceof THREE.Sprite) {
    child.geometry.dispose();
    const materials: THREE.Material[] = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach(disposeMaterialTexture);
  }
};

/** Free GPU resources of an object that leaves the scene mid-level. */
export function disposeObject(node: THREE.Object3D) {
  node.removeFromParent();
  node.traverse(disposeNode);
}

/** A woven pouch (a set) with tiny copies of its relics peeking out on top. */
function makePouch(key: ItemKey, palette: GamePalette) {
  const group = new THREE.Group();
  const sack = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, 16, 12),
    makeRisoMaterial({ color: WOVEN, halftone: 0.55 })
  );
  sack.scale.set(1, 0.82, 1);
  sack.position.y = 0.17;
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 6, 16), makeRisoMaterial({ color: palette.soga }));
  tie.rotation.x = Math.PI / 2;
  tie.position.y = 0.33;
  group.add(sack, tie);
  const contents = pouchContents(key);
  const createMini = (kind: string, index: number) => {
    const mini = makeToken(asKind(kind));
    const angle = (index / Math.max(1, contents.length)) * Math.PI * 2;
    const radius = contents.length > 1 ? 0.09 : 0;
    mini.scale.setScalar(0.45);
    mini.position.set(Math.cos(angle) * radius, 0.34, Math.sin(angle) * radius);
    return mini;
  };
  const addMini = (mini: THREE.Group) => group.add(mini);
  map(contents, createMini).forEach(addMini);
  return shadowed(group);
}

/** Mesh for any item key: a relic token or a pouch. */
export function makeItemMesh(key: ItemKey, palette: GamePalette): THREE.Object3D {
  return isPouch(key) ? makePouch(key, palette) : makeToken(asKind(key));
}

/** In-world label; `look` tells the portrait layout how to size and place it. */
export function labelSprite(
  text: string,
  palette: GamePalette,
  border = palette.inkSoft,
  size = 0.24,
  look: LookKind = "floor"
) {
  const { paper, ink } = palette;
  const sprite = makeTextSprite(text, { background: paper, border, color: ink, size });
  sprite.userData.look = look;
  return sprite;
}

/**
 * An item lying on a tile, with its name above. Items the player set down
 * rest on a small woven mat and are not picked up again automatically.
 */
export function makeFloorItem(key: ItemKey, labels: CandiLabels, palette: GamePalette, isDropped: boolean) {
  const group = new THREE.Group();
  group.add(makeItemMesh(key, palette));
  const label = labelSprite(itemName(labels, key), palette);
  label.position.y = isPouch(key) ? 0.78 : 0.66;
  group.add(label);
  if (isDropped) {
    const material = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.025, 18),
      makeRisoMaterial({ color: MATERIAL, halftone: 0.6 })
    );
    material.position.y = 0.012;
    material.receiveShadow = true;
    group.add(material);
  }
  return group;
}
