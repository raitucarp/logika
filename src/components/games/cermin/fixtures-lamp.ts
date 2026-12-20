import * as THREE from "three";
import { times } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTextSprite, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";

/** Things standing in the hall besides cabinets: fruits and spices, the lamp, the stone, pedestals. */
const FLAME = "#ffb347";

/** A text sign whose size and height the portrait layout may change; `foot` is the height its lower edge clears there. */
export interface Tag {
  readonly sprite: THREE.Sprite;
  readonly foot: number;
  readonly base: THREE.Vector3;
  readonly y: number;
}

export const asTag = (sprite: THREE.Sprite, foot: number): Tag => ({
  sprite,
  foot,
  base: sprite.scale.clone(),
  y: sprite.position.y,
});

export const signOf = (text: string, { ink }: GamePalette, background: string, foreground: string, size = 0.26) => {
  const sprite = makeTextSprite(text, { color: foreground, background, border: ink, size });
  sprite.material.depthTest = false;
  sprite.renderOrder = 6;
  return sprite;
};

/** The consistency lamp: a standing oil lamp whose small flames count the checks left. */
export function makeLamp(label: string, checks: number, palette: GamePalette) {
  const { inkSoft, gold, nila, paper } = palette;
  const group = pickable(new THREE.Group(), { action: "check" });
  const base = makeBlock(0.62, 0.14, 0.62, { color: inkSoft, halftone: 0.4 }, 0.1);
  const stem = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.62, 10), makeRisoMaterial({ color: gold, metalness: 0.35 }))
  );
  stem.position.y = 0.45;
  const bowl = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.14, 0.14, 16), makeRisoMaterial({ color: gold, metalness: 0.35 }))
  );
  bowl.position.y = 0.82;
  const flameMaterial = makeRisoMaterial({ color: FLAME, emissive: FLAME, emissiveIntensity: 1.6, halftone: 0.1 });
  const createFlame = (index: number) => {
    const angle = (index / Math.max(1, checks)) * Math.PI * 2;
    const mesh = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 8), flameMaterial);
    mesh.position.set(Math.cos(angle) * 0.17, 0.98, Math.sin(angle) * 0.17);
    return mesh;
  };
  const flames = times(checks, createFlame);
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
    setLeft: (checksLeft: number) => {
      const setFlameVisible = (flame: THREE.Mesh<THREE.ConeGeometry, THREE.MeshStandardMaterial>, index: number) =>
        (flame.visible = index < checksLeft);
      return flames.forEach(setFlameVisible);
    },
    tick: (elapsed: number) => {
      const brightness = 1 + glow.boost;
      const setScale = ({ scale }: THREE.Mesh<THREE.ConeGeometry, THREE.MeshStandardMaterial>, index: number) =>
        scale.set(brightness, brightness * (1 + Math.sin(elapsed * 12 + index * 2) * 0.12), brightness);
      flames.forEach(setScale);
      light.intensity = 3 * brightness;
    },
  };
}
