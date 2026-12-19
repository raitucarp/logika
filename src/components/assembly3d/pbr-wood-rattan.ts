import { range, times } from "lodash-es";
import { createCanvasTriple, finalizePBR } from "./uv-helpers";
import type { PBRTextureSet } from "./types";

export function createWoodPBR(
  baseHex = "#7c4b27",
  darkHex = "#3d220e",
  repeat = 1
): PBRTextureSet {
  const size = 512;
  const { cMap, cBump, cRough, ctxM, ctxB, ctxR } = createCanvasTriple(size);

  ctxM.fillStyle = baseHex;
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = "#888888";
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = "#a0a0a0";
  ctxR.fillRect(0, 0, size, size);

  range(0, size, 3).forEach((y) => {
    const shade = Math.sin(y * 0.09) * 0.5 + 0.5;
    ctxM.strokeStyle = darkHex;
    ctxM.globalAlpha = 0.14 + shade * 0.24;
    ctxM.lineWidth = 1.6 + (y % 5) * 0.35;

    ctxB.strokeStyle = shade > 0.5 ? "#555555" : "#bbbbbb";
    ctxB.globalAlpha = 0.45;
    ctxB.lineWidth = 2;

    ctxR.strokeStyle = shade > 0.5 ? "#c8c8c8" : "#787878";
    ctxR.globalAlpha = 0.35;
    ctxR.lineWidth = 2;

    const drawWave = (ctx: CanvasRenderingContext2D) => {
      ctx.beginPath();
      range(0, size + 1, 16).forEach((x) => {
        const dy = Math.sin(x * 0.025 + y * 0.04) * 6 + Math.cos(x * 0.06 - y * 0.02) * 2.5;
        if (x === 0) ctx.moveTo(x, y + dy);
        else ctx.lineTo(x, y + dy);
      });
      ctx.stroke();
    };
    drawWave(ctxM);
    drawWave(ctxB);
    drawWave(ctxR);
  });

  ctxM.globalAlpha = 0.25;
  ctxB.globalAlpha = 0.5;
  range(8, 52, 7).forEach((r) => {
    ctxM.strokeStyle = darkHex;
    ctxM.beginPath();
    ctxM.ellipse(340, 180, r * 1.8, r * 0.65, 0.15, 0, Math.PI * 2);
    ctxM.stroke();
    ctxB.strokeStyle = "#444444";
    ctxB.beginPath();
    ctxB.ellipse(340, 180, r * 1.8, r * 0.65, 0.15, 0, Math.PI * 2);
    ctxB.stroke();
  });

  return finalizePBR(cMap, cBump, cRough, repeat, repeat);
}

export function createRattanPBR(repeatX = 8, repeatY = 2): PBRTextureSet {
  const size = 256;
  const { cMap, cBump, cRough, ctxM, ctxB, ctxR } = createCanvasTriple(size);

  ctxM.fillStyle = "#5c3e1b";
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = "#222222";
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = "#d0d0d0";
  ctxR.fillRect(0, 0, size, size);

  const cell = 32;
  times(size / cell, (row) => {
    times(size / cell, (col) => {
      const x = col * cell;
      const y = row * cell;
      const isHorizontal = (row + col) % 2 === 0;
      const gradM = isHorizontal
        ? ctxM.createLinearGradient(x, y, x + cell, y)
        : ctxM.createLinearGradient(x, y, x, y + cell);
      gradM.addColorStop(0, "#9b6d31");
      gradM.addColorStop(0.5, "#e8c481");
      gradM.addColorStop(1, "#8f622a");
      ctxM.fillStyle = gradM;

      const gradB = isHorizontal
        ? ctxB.createLinearGradient(x, y, x + cell, y)
        : ctxB.createLinearGradient(x, y, x, y + cell);
      gradB.addColorStop(0, "#444444");
      gradB.addColorStop(0.5, "#ffffff");
      gradB.addColorStop(1, "#444444");
      ctxB.fillStyle = gradB;
      ctxR.fillStyle = "#969696";

      const rx = isHorizontal ? x + 1 : x + 4;
      const ry = isHorizontal ? y + 4 : y + 1;
      const rw = isHorizontal ? cell - 2 : cell - 8;
      const rh = isHorizontal ? cell - 8 : cell - 2;
      ctxM.fillRect(rx, ry, rw, rh);
      ctxB.fillRect(rx, ry, rw, rh);
      ctxR.fillRect(rx, ry, rw, rh);
    });
  });

  return finalizePBR(cMap, cBump, cRough, repeatX, repeatY);
}
