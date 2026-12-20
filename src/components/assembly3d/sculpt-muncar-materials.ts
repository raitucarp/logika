import * as THREE from "three";
import type { SharedSurfacePack } from "./types";
import { createBadgeMaterials, type BadgeMaterials } from "./sculpt-badge-materials";
import { place } from "./sculpt-mirror-shelf";

/** Materials of the auction hall: the teak bundle plus concrete, steel, sea, crates, ropes, paper and people. */
export interface MuncarMaterials extends BadgeMaterials {
  readonly concrete: THREE.MeshStandardMaterial;
  readonly steel: THREE.MeshStandardMaterial;
  readonly sea: THREE.MeshStandardMaterial;
  readonly board: THREE.MeshStandardMaterial;
  readonly peg: THREE.MeshStandardMaterial;
  readonly crateIn: THREE.MeshStandardMaterial;
  readonly crateOut: THREE.MeshStandardMaterial;
  readonly ice: THREE.MeshStandardMaterial;
  readonly fish: THREE.MeshStandardMaterial;
  readonly paper: THREE.MeshStandardMaterial;
  readonly boxWood: THREE.MeshStandardMaterial;
  readonly skin: THREE.MeshStandardMaterial;
  readonly batik: THREE.MeshStandardMaterial;
  readonly scarf: THREE.MeshStandardMaterial;
  readonly shirtBlue: THREE.MeshStandardMaterial;
  readonly shirtWhite: THREE.MeshStandardMaterial;
  readonly dark: THREE.MeshStandardMaterial;
}

export function createMuncarMaterials(surface: SharedSurfacePack): MuncarMaterials {
  const plain = (color: number, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness });
  return {
    ...createBadgeMaterials(surface),
    concrete: plain(0xd6cfbf, 0.9),
    steel: new THREE.MeshStandardMaterial({ color: 0x3f7fb0, roughness: 0.4, metalness: 0.3 }),
    sea: new THREE.MeshStandardMaterial({
      color: 0x3f9db0,
      roughness: 0.25,
      metalness: 0.1,
      transparent: true,
      opacity: 0.9,
    }),
    board: plain(0x2f4a3f, 0.85),
    peg: plain(0xf4ead2, 0.6),
    crateIn: plain(0x2f6f9f, 0.55),
    crateOut: plain(0xc0533a, 0.55),
    ice: plain(0xe8f2f4, 0.3),
    fish: new THREE.MeshStandardMaterial({ color: 0x9aa7ad, roughness: 0.3, metalness: 0.3 }),
    paper: plain(0xfbf6ea, 0.9),
    boxWood: plain(0xc9a46a, 0.7),
    skin: plain(0x9a6a45, 0.7),
    batik: plain(0x8a5a3a, 0.8),
    scarf: plain(0xe8dcc2, 0.8),
    shirtBlue: plain(0x3f7fb0, 0.75),
    shirtWhite: plain(0xf1ece0, 0.8),
    dark: plain(0x2a2a2a, 0.8),
  };
}

/**
 * A painted plate with large glyphs: the text fills most of the plate's height, so a 0.32-tall plate reads at
 * about 14 CSS pixels from the stage's resting camera. It faces +z.
 */
export function muncarPlate(text: string, width: number, height: number, ink = "#3b2414", paint = "#f4e6c4") {
  const scale = 400;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = paint;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "#5a3a1e";
    context.lineWidth = 6;
    context.strokeRect(3, 3, canvas.width - 6, canvas.height - 6);
    context.fillStyle = ink;
    context.font = `bold ${Math.round(canvas.height * 0.78)}px Georgia, serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, canvas.width / 2, canvas.height / 2 + canvas.height * 0.04, canvas.width - 10);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return place(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }),
    0,
    0,
    0
  );
}
