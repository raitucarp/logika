import { range, times } from "lodash-es";
import { createCanvasTriple, finalizeSurface } from "./texture-helpers";
import type { SurfaceTextureSet } from "./types";

export function createWoodSurface(baseHex = "#7c4b27", darkHex = "#3d220e", repeat = 1): SurfaceTextureSet {
  const size = 512;
  const { colorCanvas, bumpCanvas, roughnessCanvas, colorContext, bumpContext, roughnessContext } =
    createCanvasTriple(size);

  colorContext.fillStyle = baseHex;
  colorContext.fillRect(0, 0, size, size);
  bumpContext.fillStyle = "#888888";
  bumpContext.fillRect(0, 0, size, size);
  roughnessContext.fillStyle = "#a0a0a0";
  roughnessContext.fillRect(0, 0, size, size);
  const paintGrainLine = (y: number) => {
    const shade = Math.sin(y * 0.09) * 0.5 + 0.5;
    colorContext.strokeStyle = darkHex;
    colorContext.globalAlpha = 0.14 + shade * 0.24;
    colorContext.lineWidth = 1.6 + (y % 5) * 0.35;

    bumpContext.strokeStyle = shade > 0.5 ? "#555555" : "#bbbbbb";
    bumpContext.globalAlpha = 0.45;
    bumpContext.lineWidth = 2;

    roughnessContext.strokeStyle = shade > 0.5 ? "#c8c8c8" : "#787878";
    roughnessContext.globalAlpha = 0.35;
    roughnessContext.lineWidth = 2;

    const drawWave = (context: CanvasRenderingContext2D) => {
      context.beginPath();
      const extendWave = (x: number) => {
        const deltaY = Math.sin(x * 0.025 + y * 0.04) * 6 + Math.cos(x * 0.06 - y * 0.02) * 2.5;
        if (x === 0) context.moveTo(x, y + deltaY);
        else context.lineTo(x, y + deltaY);
      };
      range(0, size + 1, 16).forEach(extendWave);
      context.stroke();
    };
    drawWave(colorContext);
    drawWave(bumpContext);
    drawWave(roughnessContext);
  };

  range(0, size, 3).forEach(paintGrainLine);

  colorContext.globalAlpha = 0.25;
  bumpContext.globalAlpha = 0.5;
  const paintKnotRing = (index: number) => {
    colorContext.strokeStyle = darkHex;
    colorContext.beginPath();
    colorContext.ellipse(340, 180, index * 1.8, index * 0.65, 0.15, 0, Math.PI * 2);
    colorContext.stroke();
    bumpContext.strokeStyle = "#444444";
    bumpContext.beginPath();
    bumpContext.ellipse(340, 180, index * 1.8, index * 0.65, 0.15, 0, Math.PI * 2);
    bumpContext.stroke();
  };
  range(8, 52, 7).forEach(paintKnotRing);

  return finalizeSurface(colorCanvas, bumpCanvas, roughnessCanvas, repeat, repeat);
}

export function createRattanSurface(repeatX = 8, repeatY = 2): SurfaceTextureSet {
  const size = 256;
  const { colorCanvas, bumpCanvas, roughnessCanvas, colorContext, bumpContext, roughnessContext } =
    createCanvasTriple(size);

  colorContext.fillStyle = "#5c3e1b";
  colorContext.fillRect(0, 0, size, size);
  bumpContext.fillStyle = "#222222";
  bumpContext.fillRect(0, 0, size, size);
  roughnessContext.fillStyle = "#d0d0d0";
  roughnessContext.fillRect(0, 0, size, size);

  const cell = 32;
  const weaveRattanRow = (row: number) => {
    const weaveRattanStrip = (column: number) => {
      const x = column * cell;
      const y = row * cell;
      const isHorizontal = (row + column) % 2 === 0;
      const colorGradient = isHorizontal
        ? colorContext.createLinearGradient(x, y, x + cell, y)
        : colorContext.createLinearGradient(x, y, x, y + cell);
      colorGradient.addColorStop(0, "#9b6d31");
      colorGradient.addColorStop(0.5, "#e8c481");
      colorGradient.addColorStop(1, "#8f622a");
      colorContext.fillStyle = colorGradient;

      const bumpGradient = isHorizontal
        ? bumpContext.createLinearGradient(x, y, x + cell, y)
        : bumpContext.createLinearGradient(x, y, x, y + cell);
      bumpGradient.addColorStop(0, "#444444");
      bumpGradient.addColorStop(0.5, "#ffffff");
      bumpGradient.addColorStop(1, "#444444");
      bumpContext.fillStyle = bumpGradient;
      roughnessContext.fillStyle = "#969696";

      const radiusX = isHorizontal ? x + 1 : x + 4;
      const radiusY = isHorizontal ? y + 4 : y + 1;
      const stripWidth = isHorizontal ? cell - 2 : cell - 8;
      const stripHeight = isHorizontal ? cell - 8 : cell - 2;
      colorContext.fillRect(radiusX, radiusY, stripWidth, stripHeight);
      bumpContext.fillRect(radiusX, radiusY, stripWidth, stripHeight);
      roughnessContext.fillRect(radiusX, radiusY, stripWidth, stripHeight);
    };
    times(size / cell, weaveRattanStrip);
  };
  times(size / cell, weaveRattanRow);

  return finalizeSurface(colorCanvas, bumpCanvas, roughnessCanvas, repeatX, repeatY);
}
