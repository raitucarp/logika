import { range, times } from "lodash-es";
import { createCanvasTriple, finalizePBR } from "./uv-helpers";
import { createWoodPBR, createRattanPBR } from "./pbr-wood-rattan";
import { createLotusLeafPBR, createPetalPBR } from "./pbr-botanical";
import type { PBRTextureSet, SharedPBRPack } from "./types";

export function createCeramicPBR(baseHex: string, rimHex: string): PBRTextureSet {
  const size = 256;
  const { cMap, cBump, cRough, ctxM, ctxB, ctxR } = createCanvasTriple(size);

  const g = ctxM.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0, rimHex);
  g.addColorStop(0.5, baseHex);
  g.addColorStop(1, rimHex);
  ctxM.fillStyle = g;
  ctxM.fillRect(0, 0, size, size);

  ctxB.fillStyle = "#808080";
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = "#363636";
  ctxR.fillRect(0, 0, size, size);

  range(0, size, 6).forEach((y) => {
    ctxB.strokeStyle = y % 12 === 0 ? "#9c9c9c" : "#646464";
    ctxB.lineWidth = 2;
    ctxB.beginPath();
    ctxB.moveTo(0, y);
    ctxB.lineTo(size, y);
    ctxB.stroke();
  });
  times(420, (i) => {
    const sx = (i * 97) % size;
    const sy = (i * 53) % size;
    ctxM.fillStyle = i % 2 === 0 ? "rgba(255,245,230,0.16)" : "rgba(35,18,10,0.22)";
    ctxM.fillRect(sx, sy, 2, 2);
  });

  return finalizePBR(cMap, cBump, cRough, 1, 1);
}

export function createWaterRipplePBR(baseHex: string, deepHex: string): PBRTextureSet {
  const size = 256;
  const { cMap, cBump, cRough, ctxM, ctxB, ctxR } = createCanvasTriple(size);

  const g = ctxM.createRadialGradient(128, 128, 10, 128, 128, 128);
  g.addColorStop(0, baseHex);
  g.addColorStop(1, deepHex);
  ctxM.fillStyle = g;
  ctxM.fillRect(0, 0, size, size);

  ctxB.fillStyle = "#808080";
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = "#1c1c1c";
  ctxR.fillRect(0, 0, size, size);

  range(14, 124, 16).forEach((r) => {
    ctxB.strokeStyle = "#d8d8d8";
    ctxB.lineWidth = 4;
    ctxB.beginPath();
    ctxB.arc(128, 128, r, 0, Math.PI * 2);
    ctxB.stroke();

    ctxM.strokeStyle = "rgba(255,255,255,0.14)";
    ctxM.lineWidth = 2;
    ctxM.beginPath();
    ctxM.arc(128, 128, r, 0, Math.PI * 2);
    ctxM.stroke();
  });

  return finalizePBR(cMap, cBump, cRough);
}

export function createSharedPBRPack(): SharedPBRPack {
  return {
    teakPBR: createWoodPBR("#845129", "#3d200c", 1),
    darkTeakPBR: createWoodPBR("#573419", "#261408", 1),
    rattanPBR: createRattanPBR(8, 2),
    leafOuterPBR: createLotusLeafPBR(false),
    leafInnerPBR: createLotusLeafPBR(true),
    coralPetalPBR: createPetalPBR(false),
    goldPetalPBR: createPetalPBR(true),
    clayPBR: createCeramicPBR("#be5a30", "#7c3318"),
    amberCeramicPBR: createCeramicPBR("#c96b24", "#8a4212"),
    tealCeramicPBR: createCeramicPBR("#1d6478", "#0f3d4b"),
    jadeWaterPBR: createWaterRipplePBR("#4da39a", "#1f615d"),
    amberWaterPBR: createWaterRipplePBR("#f4b24c", "#c6691d"),
    tealWaterPBR: createWaterRipplePBR("#2fa1b3", "#124c5c"),
  };
}
