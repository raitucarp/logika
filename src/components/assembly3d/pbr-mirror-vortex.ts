import { forEach, times } from "lodash-es";
import { match } from "ts-pattern";
import { createCanvasTriple, finalizePBR } from "./uv-helpers";
import type { PBRTextureSet } from "./types";

/** Polished obsidian disc with a two-armed gold spiral inlay (the "vortex" floor). */
export function createObsidianSpiralPBR(): PBRTextureSet {
  const size = 512;
  const c = size / 2;
  const { cMap, cBump, cRough, ctxM, ctxB, ctxR } = createCanvasTriple(size);

  const g = ctxM.createRadialGradient(c, c, 20, c, c, c);
  g.addColorStop(0, "#2a3242");
  g.addColorStop(1, "#11151e");
  ctxM.fillStyle = g;
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = "#808080";
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = "#262626";
  ctxR.fillRect(0, 0, size, size);

  const spiralPoints = (phase: number) =>
    times(300, (k) => {
      const a = k * 0.055 + phase;
      const r = 8 + k * 0.8;
      return [c + Math.cos(a) * r, c + Math.sin(a) * r] as const;
    });

  forEach([0, Math.PI], (phase) => {
    const pts = spiralPoints(phase);
    const trace = (ctx: CanvasRenderingContext2D, style: string, width: number) => {
      ctx.strokeStyle = style;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      forEach(pts, ([x, y]) => ctx.lineTo(x, y));
      ctx.stroke();
    };
    trace(ctxM, "#c9a24a", 5);
    trace(ctxB, "#4a4a4a", 7);
    trace(ctxR, "#5a5a5a", 6);
  });

  times(500, (i) => {
    ctxM.fillStyle = i % 3 === 0 ? "rgba(160,190,230,0.10)" : "rgba(0,0,0,0.18)";
    ctxM.fillRect((i * 131) % size, (i * 71) % size, 2, 2);
  });

  return finalizePBR(cMap, cBump, cRough);
}

/** Old silvered glass: bright, faintly brushed, with soft tarnish blooms at the edges. */
export function createSilverMirrorPBR(): PBRTextureSet {
  const size = 256;
  const { cMap, cBump, cRough, ctxM, ctxB, ctxR } = createCanvasTriple(size);

  const g = ctxM.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, "#eef3f8");
  g.addColorStop(0.5, "#b9c4d0");
  g.addColorStop(1, "#e2e8ef");
  ctxM.fillStyle = g;
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = "#808080";
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = "#101010";
  ctxR.fillRect(0, 0, size, size);

  times(64, (i) => {
    const x = (i * 4) % size;
    ctxB.fillStyle = i % 2 === 0 ? "#868686" : "#7a7a7a";
    ctxB.fillRect(x, 0, 1, size);
  });
  times(28, (i) => {
    const edge = i % 4;
    const [x, y] = match(edge)
      .returnType<[number, number]>()
      .with(0, () => [(i * 37) % size, 10])
      .with(1, () => [(i * 37) % size, size - 10])
      .with(2, () => [8, (i * 53) % size])
      .otherwise(() => [size - 8, (i * 53) % size]);
    const r = 6 + (i % 5) * 3;
    ctxM.fillStyle = "rgba(120,96,60,0.12)";
    ctxR.fillStyle = "rgba(140,140,140,0.5)";
    forEach([ctxM, ctxR], (ctx) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  return finalizePBR(cMap, cBump, cRough);
}
