import * as THREE from "three";
import { forEach } from "lodash-es";
import type { TileKind } from "./inverse-strip-math";

/** Colours of the scribe's table: dried lontar leaf, rice paper, soot ink, the brown of carved strokes. */
export const SCRIBE = {
  leaf: "#d9b56a",
  leafEdge: "#a9823f",
  paper: "#f4ecd8",
  paperEdge: "#c9b994",
  ink: "#1f1a14",
  carve: "#4a2e14",
  unknown: "#8a8a8a",
};

/** Four little rhombi, the "sulapa eppa" square the Lontara letters are said to grow from. */
function sulapa(context: CanvasRenderingContext2D, x: number, y: number, rhombusSize: number) {
  context.lineWidth = 3;
  const drawRhombus = ([deltaX, deltaY]: number[]) => {
    const centerX = x + deltaX * rhombusSize * 1.3;
    const centerY = y + deltaY * rhombusSize * 0.9;
    context.beginPath();
    context.moveTo(centerX, centerY - rhombusSize * 0.5);
    context.lineTo(centerX + rhombusSize * 0.5, centerY);
    context.lineTo(centerX, centerY + rhombusSize * 0.5);
    context.lineTo(centerX - rhombusSize * 0.5, centerY);
    context.closePath();
    context.stroke();
  };
  forEach(
    [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ],
    drawRhombus
  );
}

/**
 * The top of one tile: a strip of lontar leaf with the sign's name carved in brown,
 * or a slip of paper with the Latin spelling in ink; "?" when the table gave nothing.
 */
export function tileTexture(label: string | undefined, kind: TileKind): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 192;
  const context = canvas.getContext("2d");
  if (context) {
    const isLeaf = kind === "sign";
    const sheetColor = isLeaf ? SCRIBE.leaf : SCRIBE.paper;
    const inkColor = isLeaf ? SCRIBE.carve : SCRIBE.ink;
    context.fillStyle = label === undefined ? "#d6d3cc" : sheetColor;
    context.fillRect(0, 0, 256, 192);
    context.strokeStyle = isLeaf ? SCRIBE.leafEdge : SCRIBE.paperEdge;
    context.lineWidth = 8;
    context.strokeRect(4, 4, 248, 184);
    if (isLeaf) {
      context.globalAlpha = 0.25;
      const drawLeafLine = (y: number) => context.fillRect(10, y, 236, 2);
      forEach([40, 80, 120, 160], drawLeafLine);
      context.globalAlpha = 1;
      context.strokeStyle = SCRIBE.carve;
      sulapa(context, 34, 30, 9);
    }
    context.fillStyle = label === undefined ? SCRIBE.unknown : inkColor;
    const size = (label ?? "?").length > 3 ? 58 : 74;
    context.font = `${isLeaf ? "italic " : ""}bold ${size}px Georgia, serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(label ?? "?", 128, 110, 236);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export const TILE = { width: 0.42, height: 0.05, depth: 0.32 };

/** A tile mesh: plain sides, the labelled texture on top. */
export function makeTile(label: string | undefined, kind: TileKind) {
  const side = new THREE.MeshStandardMaterial({
    color: kind === "sign" ? SCRIBE.leafEdge : SCRIBE.paperEdge,
    roughness: 0.8,
  });
  const top = new THREE.MeshStandardMaterial({ map: tileTexture(label, kind), roughness: 0.75 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(TILE.width, TILE.height, TILE.depth), [
    side,
    side,
    top,
    side,
    side,
    side,
  ]);
  mesh.castShadow = true;
  return mesh;
}
