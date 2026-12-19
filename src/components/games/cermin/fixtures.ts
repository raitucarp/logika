import * as THREE from "three";
import { times } from "lodash-es";
import { makeBlock, makeMarker, makeRisoMaterial, makeTextSprite, makeToken, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { mirrorMaterial } from "./hall";
import type { ItemSpec } from "./types";

/** Things standing in the hall besides cabinets: fruits and spices, the lamp, the stone, pedestals. */

const FLAME = "#ffb347";
export const ITEM_TOP = 0.42;
export const SPOT_TOP = 0.1;

/** A text sign whose size and height the portrait layout may change; `foot` is the height its lower edge clears there. */
export interface Tag {
  readonly sprite: THREE.Sprite;
  readonly foot: number;
  readonly base: THREE.Vector3;
  readonly y: number;
}

const asTag = (sprite: THREE.Sprite, foot: number): Tag => ({ sprite, foot, base: sprite.scale.clone(), y: sprite.position.y });

/** Shows a tag `h` high with its lower edge `lift` above its foot (portrait), or as built when `h` is 0. */
export const fitTag = (tag: Tag, height: number, lift = 0) => {
  const { base, foot } = tag;
  tag.sprite.scale.copy(base).multiplyScalar(height > 0 ? height / base.y : 1);
  tag.sprite.position.set(0, height > 0 ? foot + lift + (height * Math.sqrt(6)) / 4 : tag.y, 0);
};

const signOf = (text: string, { ink }: GamePalette, bg: string, fg: string, size = 0.26) => {
  const sprite = makeTextSprite(text, { color: fg, background: bg, border: ink, size });
  sprite.material.depthTest = false;
  sprite.renderOrder = 6;
  return sprite;
};

/** A fruit or spice on a woven mat, with its name right above it. */
export function makeItem(item: ItemSpec, palette: GamePalette) {
  const { ink, paper, inkSoft } = palette;
  const { id, kind, at } = item;
  const group = pickable(new THREE.Group(), { item: id });
  const material = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.05, 20), makeRisoMaterial({ color: "#d8b77c", halftone: 0.45 })));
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

/** The consistency lamp: a standing oil lamp whose small flames count the checks left. */
export function makeLamp(label: string, checks: number, palette: GamePalette) {
  const { inkSoft, gold, nila, paper } = palette;
  const group = pickable(new THREE.Group(), { action: "check" });
  const base = makeBlock(0.62, 0.14, 0.62, { color: inkSoft, halftone: 0.4 }, 0.1);
  const stem = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.62, 10), makeRisoMaterial({ color: gold, metalness: 0.35 })));
  stem.position.y = 0.45;
  const bowl = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.14, 0.14, 16), makeRisoMaterial({ color: gold, metalness: 0.35 })));
  bowl.position.y = 0.82;
  const flameMat = makeRisoMaterial({ color: FLAME, emissive: FLAME, emissiveIntensity: 1.6, halftone: 0.1 });
  const flames = times(checks, (index) => {
    const angle = (index / Math.max(1, checks)) * Math.PI * 2;
    const mesh = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 8), flameMat);
    mesh.position.set(Math.cos(angle) * 0.17, 0.98, Math.sin(angle) * 0.17);
    return mesh;
  });
  const light = new THREE.PointLight(FLAME, 3, 4, 1.6);
  light.position.y = 1.25;
  const sign = signOf(label, palette, nila, paper);
  sign.position.y = 1.42;
  group.add(base, stem, bowl, light, sign, ...flames);
  const glow = { boost: 0 };
  return {
    group,
    glow,
    tag: asTag(sign, 1.12),
    setLeft: (n: number) => flames.forEach((flame, index) => (flame.visible = index < n)),
    tick: (elapsed: number) => {
      const k = 1 + glow.boost;
      flames.forEach(({ scale }, index) => scale.set(k, k * (1 + Math.sin(elapsed * 12 + index * 2) * 0.12), k));
      light.intensity = 3 * k;
    },
  };
}

/** The stone of "impossible": a cracked mirror shard on a dark slab. */
export function makeStone(label: string, palette: GamePalette) {
  const { ink, soga, paper } = palette;
  const group = pickable(new THREE.Group(), { action: "declare" });
  const slab = makeBlock(0.7, 0.2, 0.62, { color: ink, halftone: 0.4 }, 0.08);
  const shard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.05), mirrorMaterial(palette, true));
  shard.position.set(0, 0.52, 0);
  shard.rotation.set(0.12, Math.PI / 4, 0.18);
  const crackMat = makeRisoMaterial({ color: soga, emissive: soga, emissiveIntensity: 0.4 });
  const cracks = [0.7, -0.7].map((r) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.07), crackMat);
    mesh.position.copy(shard.position);
    mesh.rotation.set(0.12, Math.PI / 4, r);
    return mesh;
  });
  const sign = signOf(label, palette, soga, paper);
  sign.position.y = 1.16;
  group.add(slab, shard, sign, ...cracks);
  return {
    group,
    tag: asTag(sign, 0.86),
    setArmed: (isOn: boolean) => (crackMat.emissiveIntensity = isOn ? 1.2 : 0.4),
  };
}

/** A round stone pedestal where a movable cabinet may stand. */
export function makeSpot(index: number, palette: GamePalette) {
  const { paperDeep, sage } = palette;
  const group = pickable(new THREE.Group(), { spot: index });
  const disc = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.56, SPOT_TOP, 28), makeRisoMaterial({ color: paperDeep, halftone: 0.45 })));
  disc.position.y = SPOT_TOP / 2;
  const marker = makeMarker(sage, 0.56);
  marker.position.y = SPOT_TOP + 0.02;
  marker.visible = false;
  group.add(disc, marker);
  return { group, setOpen: (isOn: boolean) => (marker.visible = isOn) };
}
