import * as THREE from "three";
import { makeBlock, makeMarker, makeRisoMaterial, makeTextSprite, makeToken, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { mirrorMaterial } from "./hall";
import type { ItemSpecification } from "./types";
import { asTag, signOf, Tag } from "./fixtures-lamp";
export const ITEM_TOP = 0.42;
export const SPOT_TOP = 0.1;

/** Shows a tag `h` high with its lower edge `lift` above its foot (portrait), or as built when `h` is 0. */
export const fitTag = (tag: Tag, height: number, lift = 0) => {
  const { base, foot } = tag;
  tag.sprite.scale.copy(base).multiplyScalar(height > 0 ? height / base.y : 1);
  tag.sprite.position.set(0, height > 0 ? foot + lift + (height * Math.sqrt(6)) / 4 : tag.y, 0);
};

/** A fruit or spice on a woven mat, with its name right above it. */
export function makeItem(item: ItemSpecification, palette: GamePalette) {
  const { ink, paper, inkSoft } = palette;
  const { id, kind, at } = item;
  const group = pickable(new THREE.Group(), { item: id });
  const material = shadowed(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.34, 0.05, 20),
      makeRisoMaterial({ color: "#d8b77c", halftone: 0.45 })
    )
  );
  material.position.y = 0.025;
  const token = makeToken(kind);
  token.position.y = 0.05;
  const name = makeTextSprite(item.name, { color: ink, background: paper, border: inkSoft, size: 0.2 });
  name.position.y = 0.72;
  // Drawn over the cords, so none runs across the name.
  name.material.depthTest = false;
  name.renderOrder = 6;
  group.add(material, token, name);
  group.position.set(at[0], 0, at[1]);
  return { group, token, tag: asTag(name, ITEM_TOP) };
}

/** The stone of "impossible": a cracked mirror shard on a dark slab. */
export function makeStone(label: string, palette: GamePalette) {
  const { ink, soga, paper } = palette;
  const group = pickable(new THREE.Group(), { action: "declare" });
  const slab = makeBlock(0.7, 0.2, 0.62, { color: ink, halftone: 0.4 }, 0.08);
  const shard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.05), mirrorMaterial(palette, true));
  shard.position.set(0, 0.52, 0);
  shard.rotation.set(0.12, Math.PI / 4, 0.18);
  const crackMaterial = makeRisoMaterial({ color: soga, emissive: soga, emissiveIntensity: 0.4 });
  const createCrack = (angle: number) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.07), crackMaterial);
    mesh.position.copy(shard.position);
    mesh.rotation.set(0.12, Math.PI / 4, angle);
    return mesh;
  };
  const cracks = [0.7, -0.7].map(createCrack);
  const sign = signOf(label, palette, soga, paper);
  sign.position.y = 1.16;
  group.add(slab, shard, sign, ...cracks);
  return {
    group,
    tag: asTag(sign, 0.86),
    setArmed: (isOn: boolean) => (crackMaterial.emissiveIntensity = isOn ? 1.2 : 0.4),
  };
}

/** A round stone pedestal where a movable cabinet may stand. */
export function makeSpot(index: number, palette: GamePalette) {
  const { paperDeep, sage } = palette;
  const group = pickable(new THREE.Group(), { spot: index });
  const disc = shadowed(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.56, SPOT_TOP, 28),
      makeRisoMaterial({ color: paperDeep, halftone: 0.45 })
    )
  );
  disc.position.y = SPOT_TOP / 2;
  const marker = makeMarker(sage, 0.56);
  marker.position.y = SPOT_TOP + 0.02;
  marker.visible = false;
  group.add(disc, marker);
  return { group, setOpen: (isOn: boolean) => (marker.visible = isOn) };
}
