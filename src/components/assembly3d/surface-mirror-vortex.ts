import { forEach, times } from "lodash-es";
import { match } from "ts-pattern";
import { createCanvasTriple, finalizeSurface } from "./texture-helpers";
import type { SurfaceTextureSet } from "./types";

/** Polished obsidian disc with a two-armed gold spiral inlay (the "vortex" floor). */
export function createObsidianSpiralSurface(): SurfaceTextureSet {
  const size = 512;
  const center = size / 2;
  const { colorCanvas, bumpCanvas, roughnessCanvas, colorContext, bumpContext, roughnessContext } =
    createCanvasTriple(size);

  const gradient = colorContext.createRadialGradient(center, center, 20, center, center, center);
  gradient.addColorStop(0, "#2a3242");
  gradient.addColorStop(1, "#11151e");
  colorContext.fillStyle = gradient;
  colorContext.fillRect(0, 0, size, size);
  bumpContext.fillStyle = "#808080";
  bumpContext.fillRect(0, 0, size, size);
  roughnessContext.fillStyle = "#262626";
  roughnessContext.fillRect(0, 0, size, size);

  const spiralPoints = (phase: number) => {
    const createSpiralPoint = (index: number) => {
      const angle = index * 0.055 + phase;
      const radius = 8 + index * 0.8;
      return [center + Math.cos(angle) * radius, center + Math.sin(angle) * radius] as const;
    };
    return times(300, createSpiralPoint);
  };
  const inlaySpiralArm = (phase: number) => {
    const points = spiralPoints(phase);
    const trace = (context: CanvasRenderingContext2D, style: string, width: number) => {
      context.strokeStyle = style;
      context.lineWidth = width;
      context.beginPath();
      context.moveTo(points[0][0], points[0][1]);
      const extendTrace = ([x, y]: readonly [number, number]) => context.lineTo(x, y);
      forEach(points, extendTrace);
      context.stroke();
    };
    trace(colorContext, "#c9a24a", 5);
    trace(bumpContext, "#4a4a4a", 7);
    trace(roughnessContext, "#5a5a5a", 6);
  };

  forEach([0, Math.PI], inlaySpiralArm);
  const paintObsidianFleck = (index: number) => {
    colorContext.fillStyle = index % 3 === 0 ? "rgba(160,190,230,0.10)" : "rgba(0,0,0,0.18)";
    colorContext.fillRect((index * 131) % size, (index * 71) % size, 2, 2);
  };

  times(500, paintObsidianFleck);

  return finalizeSurface(colorCanvas, bumpCanvas, roughnessCanvas);
}

/** Old silvered glass: bright, faintly brushed, with soft tarnish blooms at the edges. */
export function createSilverMirrorSurface(): SurfaceTextureSet {
  const size = 256;
  const { colorCanvas, bumpCanvas, roughnessCanvas, colorContext, bumpContext, roughnessContext } =
    createCanvasTriple(size);

  const gradient = colorContext.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, "#eef3f8");
  gradient.addColorStop(0.5, "#b9c4d0");
  gradient.addColorStop(1, "#e2e8ef");
  colorContext.fillStyle = gradient;
  colorContext.fillRect(0, 0, size, size);
  bumpContext.fillStyle = "#808080";
  bumpContext.fillRect(0, 0, size, size);
  roughnessContext.fillStyle = "#101010";
  roughnessContext.fillRect(0, 0, size, size);
  const paintBrushedLine = (index: number) => {
    const x = (index * 4) % size;
    bumpContext.fillStyle = index % 2 === 0 ? "#868686" : "#7a7a7a";
    bumpContext.fillRect(x, 0, 1, size);
  };

  times(64, paintBrushedLine);
  const paintTarnishBloom = (index: number) => {
    const edge = index % 4;
    const whenZero = (): [number, number] => [(index * 37) % size, 10];
    const whenOne = (): [number, number] => [(index * 37) % size, size - 10];
    const whenTwo = (): [number, number] => [8, (index * 53) % size];
    const otherwiseRightEdge = (): [number, number] => [size - 8, (index * 53) % size];
    const [x, y] = match(edge)
      .returnType<[number, number]>()
      .with(0, whenZero)
      .with(1, whenOne)
      .with(2, whenTwo)
      .otherwise(otherwiseRightEdge);
    const radius = 6 + (index % 5) * 3;
    colorContext.fillStyle = "rgba(120,96,60,0.12)";
    roughnessContext.fillStyle = "rgba(140,140,140,0.5)";
    const fillBloom = (context: CanvasRenderingContext2D) => {
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    };
    forEach([colorContext, roughnessContext], fillBloom);
  };
  times(28, paintTarnishBloom);

  return finalizeSurface(colorCanvas, bumpCanvas, roughnessCanvas);
}
