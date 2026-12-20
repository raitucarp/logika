import { forEach, range, times } from "lodash-es";
import { createCanvasTriple, finalizeSurface } from "./texture-helpers";
import type { SurfaceTextureSet } from "./types";

export function createLotusLeafSurface(hasGoldTrim = false): SurfaceTextureSet {
  const size = 512;
  const { colorCanvas, bumpCanvas, roughnessCanvas, colorContext, bumpContext, roughnessContext } =
    createCanvasTriple(size);

  const gradient = colorContext.createRadialGradient(256, 256, 18, 256, 256, 252);
  gradient.addColorStop(0, "#8cc49e");
  gradient.addColorStop(0.55, "#4c8b6e");
  gradient.addColorStop(0.88, "#31634d");
  gradient.addColorStop(1, hasGoldTrim ? "#d8ae50" : "#254d3c");
  colorContext.fillStyle = gradient;
  colorContext.fillRect(0, 0, size, size);

  bumpContext.fillStyle = "#6e6e6e";
  bumpContext.fillRect(0, 0, size, size);
  roughnessContext.fillStyle = "#959595";
  roughnessContext.fillRect(0, 0, size, size);
  const paintLeafVein = (index: number) => {
    const angle = (index / 18) * Math.PI * 2;
    const bendX = 256 + Math.cos(angle + 0.08) * 140;
    const my = 256 + Math.sin(angle + 0.08) * 140;
    const endX = 256 + Math.cos(angle) * 242;
    const endY = 256 + Math.sin(angle) * 242;

    const strokeVein = (context: CanvasRenderingContext2D, color: string, width: number) => {
      context.strokeStyle = color;
      context.lineWidth = width;
      context.beginPath();
      context.moveTo(256, 256);
      context.quadraticCurveTo(bendX, my, endX, endY);
      context.stroke();
      const strokeVeinFork = (angleOffset: number) => {
        context.beginPath();
        context.moveTo(bendX, my);
        context.lineTo(256 + Math.cos(angle + angleOffset) * 225, 256 + Math.sin(angle + angleOffset) * 225);
        context.stroke();
      };

      [-0.14, 0.14].forEach(strokeVeinFork);
    };

    strokeVein(colorContext, "rgba(218, 245, 224, 0.42)", 3);
    strokeVein(bumpContext, "#e8e8e8", 4.5);
    strokeVein(roughnessContext, "#606060", 3);
  };

  times(18, paintLeafVein);
  const paintDewDrop = (index: number) => {
    const dropAngle = index * 1.7;
    const dropRadius = 75 + (index % 4) * 42;
    const deltaX = 256 + Math.cos(dropAngle) * dropRadius;
    const deltaY = 256 + Math.sin(dropAngle) * dropRadius;
    bumpContext.fillStyle = "#ffffff";
    bumpContext.beginPath();
    bumpContext.arc(deltaX, deltaY, 6, 0, Math.PI * 2);
    bumpContext.fill();
    roughnessContext.fillStyle = "#181818";
    roughnessContext.beginPath();
    roughnessContext.arc(deltaX, deltaY, 6, 0, Math.PI * 2);
    roughnessContext.fill();
  };

  times(14, paintDewDrop);

  return finalizeSurface(colorCanvas, bumpCanvas, roughnessCanvas);
}

export function createPetalSurface(isGolden = false): SurfaceTextureSet {
  const size = 256;
  const { colorCanvas, bumpCanvas, roughnessCanvas, colorContext, bumpContext, roughnessContext } =
    createCanvasTriple(size);

  const gradient = colorContext.createLinearGradient(0, size, 0, 0);
  const stops: [number, string][] = isGolden
    ? [
        [0, "#b87f1e"],
        [0.55, "#ecc054"],
        [1, "#fff1be"],
      ]
    : [
        [0, "#fff5e9"],
        [0.42, "#fbd0b8"],
        [0.78, "#ee8c73"],
        [1, "#d95d47"],
      ];
  const addColorStopForCreatePetalSurface = ([offset, color]: [number, string]) => gradient.addColorStop(offset, color);
  forEach(stops, addColorStopForCreatePetalSurface);
  colorContext.fillStyle = gradient;
  colorContext.fillRect(0, 0, size, size);

  bumpContext.fillStyle = "#7c7c7c";
  bumpContext.fillRect(0, 0, size, size);
  roughnessContext.fillStyle = isGolden ? "#454545" : "#808080";
  roughnessContext.fillRect(0, 0, size, size);
  const paintPetalVein = (index: number) => {
    const x = (index / 16) * size;
    colorContext.strokeStyle = isGolden ? "rgba(255,250,210,0.35)" : "rgba(255,245,235,0.35)";
    colorContext.lineWidth = 1.6;
    colorContext.beginPath();
    colorContext.moveTo(128, size);
    colorContext.quadraticCurveTo(x, size * 0.5, x, 0);
    colorContext.stroke();

    bumpContext.strokeStyle = index % 2 === 0 ? "#c8c8c8" : "#555555";
    bumpContext.lineWidth = 2.4;
    bumpContext.beginPath();
    bumpContext.moveTo(128, size);
    bumpContext.quadraticCurveTo(x, size * 0.5, x, 0);
    bumpContext.stroke();
  };

  range(1, 16).forEach(paintPetalVein);

  return finalizeSurface(colorCanvas, bumpCanvas, roughnessCanvas);
}
