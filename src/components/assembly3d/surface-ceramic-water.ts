import { range, times } from "lodash-es";
import { createCanvasTriple, finalizeSurface } from "./texture-helpers";
import { createWoodSurface, createRattanSurface } from "./surface-wood-rattan";
import { createLotusLeafSurface, createPetalSurface } from "./surface-botanical";
import type { SurfaceTextureSet, SharedSurfacePack } from "./types";

export function createCeramicSurface(baseHex: string, rimHex: string): SurfaceTextureSet {
  const size = 256;
  const { colorCanvas, bumpCanvas, roughnessCanvas, colorContext, bumpContext, roughnessContext } =
    createCanvasTriple(size);

  const gradient = colorContext.createLinearGradient(0, 0, 0, size);
  gradient.addColorStop(0, rimHex);
  gradient.addColorStop(0.5, baseHex);
  gradient.addColorStop(1, rimHex);
  colorContext.fillStyle = gradient;
  colorContext.fillRect(0, 0, size, size);

  bumpContext.fillStyle = "#808080";
  bumpContext.fillRect(0, 0, size, size);
  roughnessContext.fillStyle = "#363636";
  roughnessContext.fillRect(0, 0, size, size);
  const paintThrowingRidge = (y: number) => {
    bumpContext.strokeStyle = y % 12 === 0 ? "#9c9c9c" : "#646464";
    bumpContext.lineWidth = 2;
    bumpContext.beginPath();
    bumpContext.moveTo(0, y);
    bumpContext.lineTo(size, y);
    bumpContext.stroke();
  };

  range(0, size, 6).forEach(paintThrowingRidge);
  const paintGlazeSpeckle = (index: number) => {
    const screenX = (index * 97) % size;
    const screenY = (index * 53) % size;
    colorContext.fillStyle = index % 2 === 0 ? "rgba(255,245,230,0.16)" : "rgba(35,18,10,0.22)";
    colorContext.fillRect(screenX, screenY, 2, 2);
  };
  times(420, paintGlazeSpeckle);

  return finalizeSurface(colorCanvas, bumpCanvas, roughnessCanvas, 1, 1);
}

export function createWaterRippleSurface(baseHex: string, deepHex: string): SurfaceTextureSet {
  const size = 256;
  const { colorCanvas, bumpCanvas, roughnessCanvas, colorContext, bumpContext, roughnessContext } =
    createCanvasTriple(size);

  const gradient = colorContext.createRadialGradient(128, 128, 10, 128, 128, 128);
  gradient.addColorStop(0, baseHex);
  gradient.addColorStop(1, deepHex);
  colorContext.fillStyle = gradient;
  colorContext.fillRect(0, 0, size, size);

  bumpContext.fillStyle = "#808080";
  bumpContext.fillRect(0, 0, size, size);
  roughnessContext.fillStyle = "#1c1c1c";
  roughnessContext.fillRect(0, 0, size, size);
  const paintRippleRing = (index: number) => {
    bumpContext.strokeStyle = "#d8d8d8";
    bumpContext.lineWidth = 4;
    bumpContext.beginPath();
    bumpContext.arc(128, 128, index, 0, Math.PI * 2);
    bumpContext.stroke();

    colorContext.strokeStyle = "rgba(255,255,255,0.14)";
    colorContext.lineWidth = 2;
    colorContext.beginPath();
    colorContext.arc(128, 128, index, 0, Math.PI * 2);
    colorContext.stroke();
  };

  range(14, 124, 16).forEach(paintRippleRing);

  return finalizeSurface(colorCanvas, bumpCanvas, roughnessCanvas);
}

export function createSharedSurfacePack(): SharedSurfacePack {
  return {
    teakPBR: createWoodSurface("#845129", "#3d200c", 1),
    darkTeakPBR: createWoodSurface("#573419", "#261408", 1),
    rattanPBR: createRattanSurface(8, 2),
    leafOuterPBR: createLotusLeafSurface(false),
    leafInnerPBR: createLotusLeafSurface(true),
    coralPetalPBR: createPetalSurface(false),
    goldPetalPBR: createPetalSurface(true),
    clayPBR: createCeramicSurface("#be5a30", "#7c3318"),
    amberCeramicPBR: createCeramicSurface("#c96b24", "#8a4212"),
    tealCeramicPBR: createCeramicSurface("#1d6478", "#0f3d4b"),
    jadeWaterPBR: createWaterRippleSurface("#4da39a", "#1f615d"),
    amberWaterPBR: createWaterRippleSurface("#f4b24c", "#c6691d"),
    tealWaterPBR: createWaterRippleSurface("#2fa1b3", "#124c5c"),
  };
}
