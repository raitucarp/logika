import { forEach, range, times } from "lodash-es";
import { createCanvasTriple, finalizePBR } from "./uv-helpers";
import type { PBRTextureSet } from "./types";

export function createLotusLeafPBR(hasGoldTrim = false): PBRTextureSet {
  const size = 512;
  const { cMap, cBump, cRough, ctxM, ctxB, ctxR } = createCanvasTriple(size);

  const g = ctxM.createRadialGradient(256, 256, 18, 256, 256, 252);
  g.addColorStop(0, "#8cc49e");
  g.addColorStop(0.55, "#4c8b6e");
  g.addColorStop(0.88, "#31634d");
  g.addColorStop(1, hasGoldTrim ? "#d8ae50" : "#254d3c");
  ctxM.fillStyle = g;
  ctxM.fillRect(0, 0, size, size);

  ctxB.fillStyle = "#6e6e6e";
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = "#959595";
  ctxR.fillRect(0, 0, size, size);

  times(18, (i) => {
    const angle = (i / 18) * Math.PI * 2;
    const mx = 256 + Math.cos(angle + 0.08) * 140;
    const my = 256 + Math.sin(angle + 0.08) * 140;
    const ex = 256 + Math.cos(angle) * 242;
    const ey = 256 + Math.sin(angle) * 242;

    const strokeVein = (ctx: CanvasRenderingContext2D, color: string, w: number) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(256, 256);
      ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.stroke();

      [-0.14, 0.14].forEach((da) => {
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(256 + Math.cos(angle + da) * 225, 256 + Math.sin(angle + da) * 225);
        ctx.stroke();
      });
    };

    strokeVein(ctxM, "rgba(218, 245, 224, 0.42)", 3);
    strokeVein(ctxB, "#e8e8e8", 4.5);
    strokeVein(ctxR, "#606060", 3);
  });

  times(14, (d) => {
    const da = d * 1.7;
    const dr = 75 + (d % 4) * 42;
    const dx = 256 + Math.cos(da) * dr;
    const dy = 256 + Math.sin(da) * dr;
    ctxB.fillStyle = "#ffffff";
    ctxB.beginPath();
    ctxB.arc(dx, dy, 6, 0, Math.PI * 2);
    ctxB.fill();
    ctxR.fillStyle = "#181818";
    ctxR.beginPath();
    ctxR.arc(dx, dy, 6, 0, Math.PI * 2);
    ctxR.fill();
  });

  return finalizePBR(cMap, cBump, cRough);
}

export function createPetalPBR(isGolden = false): PBRTextureSet {
  const size = 256;
  const { cMap, cBump, cRough, ctxM, ctxB, ctxR } = createCanvasTriple(size);

  const grad = ctxM.createLinearGradient(0, size, 0, 0);
  const stops: [number, string][] = isGolden
    ? [[0, "#b87f1e"], [0.55, "#ecc054"], [1, "#fff1be"]]
    : [[0, "#fff5e9"], [0.42, "#fbd0b8"], [0.78, "#ee8c73"], [1, "#d95d47"]];
  forEach(stops, ([offset, color]) => grad.addColorStop(offset, color));
  ctxM.fillStyle = grad;
  ctxM.fillRect(0, 0, size, size);

  ctxB.fillStyle = "#7c7c7c";
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = isGolden ? "#454545" : "#808080";
  ctxR.fillRect(0, 0, size, size);

  range(1, 16).forEach((i) => {
    const x = (i / 16) * size;
    ctxM.strokeStyle = isGolden ? "rgba(255,250,210,0.35)" : "rgba(255,245,235,0.35)";
    ctxM.lineWidth = 1.6;
    ctxM.beginPath();
    ctxM.moveTo(128, size);
    ctxM.quadraticCurveTo(x, size * 0.5, x, 0);
    ctxM.stroke();

    ctxB.strokeStyle = i % 2 === 0 ? "#c8c8c8" : "#555555";
    ctxB.lineWidth = 2.4;
    ctxB.beginPath();
    ctxB.moveTo(128, size);
    ctxB.quadraticCurveTo(x, size * 0.5, x, 0);
    ctxB.stroke();
  });

  return finalizePBR(cMap, cBump, cRough);
}
