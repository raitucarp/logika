import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import type { SharedSurfacePack } from "./types";
import { createBadgeMaterials, type BadgeMaterials } from "./sculpt-badge-materials";

/** Materials of the Lontara ledger diorama: the teak/rattan bundle plus leaf, paper, threads and rims. */
export interface LontaraMaterials extends BadgeMaterials {
  readonly leaf: THREE.MeshStandardMaterial;
  readonly signs: THREE.MeshStandardMaterial[];
  readonly slips: THREE.MeshStandardMaterial[];
  readonly forthThread: THREE.MeshStandardMaterial;
  readonly backThread: THREE.MeshStandardMaterial;
  readonly fallbackThread: THREE.MeshStandardMaterial;
  readonly emptyRim: THREE.MeshStandardMaterial;
  readonly clashRim: THREE.MeshStandardMaterial;
  readonly bamboo: THREE.MeshStandardMaterial;
  readonly sail: THREE.MeshStandardMaterial;
}

type DrawFunction = (context: CanvasRenderingContext2D) => void;

const canvasTexture = (draw: DrawFunction, width = 128, height = 64) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context) draw(context);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

/** A dried lontar leaf: straw yellow with fine lengthwise veins. */
function leafGround(context: CanvasRenderingContext2D, width: number, height: number) {
  context.fillStyle = "#d9b56a";
  context.fillRect(0, 0, width, height);
  context.strokeStyle = "rgba(120,84,30,0.35)";
  context.lineWidth = 1;
  const strokeLeafVein = (y: number) => {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y + ((y * 7) % 3) - 1);
    context.stroke();
  };
  forEach(range(4, height, 6), strokeLeafVein);
}

/**
 * A sign carved on a leaf tile: an angular stroke grown from the rhombus ("sulapa eppa") that the
 * Lontara letters are drawn from; `seed` turns and stretches it so neighbouring signs differ.
 */
function glyph(context: CanvasRenderingContext2D, seed: number) {
  const strokeSize = 14 + (seed % 3) * 3;
  const points: [number, number][] = [
    [64 - strokeSize, 34],
    [64, 34 - strokeSize],
    [64 + strokeSize, 34],
    [64, 34 + strokeSize * 0.6],
  ];
  context.strokeStyle = "#4a2e14";
  context.lineWidth = 5;
  context.lineJoin = "round";
  context.beginPath();
  const traceGlyphPoint = ([x, y]: [number, number], index: number) =>
    index === 0 ? context.moveTo(x, y) : context.lineTo(x, y);
  forEach(points, traceGlyphPoint);
  if (seed % 2 === 0) context.lineTo(64 + strokeSize * 1.6, 34 - strokeSize * 0.6);
  context.stroke();
  context.fillStyle = "#4a2e14";
  context.beginPath();
  context.arc(64 + (seed % 2 === 0 ? -strokeSize * 1.2 : strokeSize * 1.3), 34 - strokeSize * 0.9, 4, 0, Math.PI * 2);
  context.fill();
}

/** A slip of rice paper with two lines of ink, like a Latin spelling seen from afar. */
function slip(context: CanvasRenderingContext2D, seed: number) {
  context.fillStyle = "#f4ecd8";
  context.fillRect(0, 0, 128, 64);
  context.strokeStyle = "#1f1a14";
  context.lineWidth = 6;
  context.lineCap = "round";
  const strokeInkLine = (y: number, index: number) => {
    context.beginPath();
    context.moveTo(26, y);
    context.lineTo(56 + ((seed + index) % 3) * 16, y);
    context.stroke();
  };
  forEach([24, 42], strokeInkLine);
}

const textured = (tex: THREE.Texture) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 });
const thread = (color: number, emissive: number) =>
  new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 0.35, roughness: 0.5 });

const paintBareLeaf = (context: CanvasRenderingContext2D) => leafGround(context, 256, 64);
const createSign = (index: number) => {
  const paintCarvedSign = (context: CanvasRenderingContext2D) => {
    leafGround(context, 128, 64);
    glyph(context, index);
  };
  return textured(canvasTexture(paintCarvedSign));
};
const createSlip = (index: number) => {
  const paintPaperSlip = (context: CanvasRenderingContext2D) => slip(context, index);
  return textured(canvasTexture(paintPaperSlip));
};

export const createLontaraMaterials = (surface: SharedSurfacePack): LontaraMaterials => ({
  ...createBadgeMaterials(surface),
  leaf: textured(canvasTexture(paintBareLeaf, 256, 64)),
  signs: map(range(5), createSign),
  slips: map(range(5), createSlip),
  forthThread: thread(0x8a2a1c, 0x3a0c06),
  backThread: thread(0x2a4f8f, 0x0c1a3a),
  fallbackThread: thread(0xe6be5c, 0x6b4a10),
  emptyRim: new THREE.MeshStandardMaterial({
    color: 0xe6be5c,
    emissive: 0x8a5a10,
    emissiveIntensity: 0.6,
    roughness: 0.4,
  }),
  clashRim: new THREE.MeshStandardMaterial({
    color: 0xd9412f,
    emissive: 0x6a120c,
    emissiveIntensity: 0.5,
    roughness: 0.4,
  }),
  bamboo: new THREE.MeshStandardMaterial({ color: 0xc9a868, roughness: 0.85 }),
  sail: new THREE.MeshStandardMaterial({ color: 0xf1e6cc, roughness: 0.9, side: THREE.DoubleSide }),
});
