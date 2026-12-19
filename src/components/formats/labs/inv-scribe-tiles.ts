import * as THREE from "three";
import { forEach } from "lodash-es";
import type { TileKind } from "./inv-strip-math";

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
function sulapa(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.lineWidth = 3;
  forEach([[-1, 0], [1, 0], [0, -1], [0, 1]], ([dx, dy]) => {
    const cx = x + dx * s * 1.3;
    const cy = y + dy * s * 0.9;
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.5);
    ctx.lineTo(cx + s * 0.5, cy);
    ctx.lineTo(cx, cy + s * 0.5);
    ctx.lineTo(cx - s * 0.5, cy);
    ctx.closePath();
    ctx.stroke();
  });
}

/**
 * The top of one tile: a strip of lontar leaf with the sign's name carved in brown,
 * or a slip of paper with the Latin spelling in ink; "?" when the table gave nothing.
 */
export function tileTexture(label: string | undefined, kind: TileKind): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const isLeaf = kind === "sign";
    const sheetColor = isLeaf ? SCRIBE.leaf : SCRIBE.paper;
    const inkColor = isLeaf ? SCRIBE.carve : SCRIBE.ink;
    ctx.fillStyle = label === undefined ? "#d6d3cc" : sheetColor;
    ctx.fillRect(0, 0, 256, 192);
    ctx.strokeStyle = isLeaf ? SCRIBE.leafEdge : SCRIBE.paperEdge;
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 248, 184);
    if (isLeaf) {
      ctx.globalAlpha = 0.25;
      forEach([40, 80, 120, 160], (y) => ctx.fillRect(10, y, 236, 2));
      ctx.globalAlpha = 1;
      ctx.strokeStyle = SCRIBE.carve;
      sulapa(ctx, 34, 30, 9);
    }
    ctx.fillStyle = label === undefined ? SCRIBE.unknown : inkColor;
    const size = (label ?? "?").length > 3 ? 58 : 74;
    ctx.font = `${isLeaf ? "italic " : ""}bold ${size}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label ?? "?", 128, 110, 236);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export const TILE = { w: 0.42, h: 0.05, d: 0.32 };

/** A tile mesh: plain sides, the labelled texture on top. */
export function makeTile(label: string | undefined, kind: TileKind) {
  const side = new THREE.MeshStandardMaterial({ color: kind === "sign" ? SCRIBE.leafEdge : SCRIBE.paperEdge, roughness: 0.8 });
  const top = new THREE.MeshStandardMaterial({ map: tileTexture(label, kind), roughness: 0.75 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(TILE.w, TILE.h, TILE.d), [side, side, top, side, side, side]);
  mesh.castShadow = true;
  return mesh;
}
