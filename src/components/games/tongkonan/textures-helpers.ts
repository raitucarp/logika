import { range } from "lodash-es";

/**
 * Canvas textures of the yard: a square of `side` × `side` tiles, either
 * plain wood with tile lines (the floor) or a carved panel in the Toraja
 * colours (red ground, black lines, a yellow sun motif, pa' barre allo).
 * With `pairs`, the tiles are drawn as dominoes: two by two along each row,
 * the last column (when the side is odd) two by two downwards, and a single
 * tile left over in the front-right corner when the count is odd.
 * Textures are cached by their look and freed with `dispose`.
 */
export const pixels = 1024;

export function drawSun(context: CanvasRenderingContext2D, color: string) {
  context.save();
  context.globalAlpha = 0.28;
  context.strokeStyle = color;
  context.fillStyle = color;
  context.lineWidth = pixels * 0.02;
  context.beginPath();
  context.arc(pixels / 2, pixels / 2, pixels * 0.16, 0, Math.PI * 2);
  context.stroke();
  const drawSunRay = (index: number) => {
    const angle = (index / 12) * Math.PI * 2;
    context.beginPath();
    context.moveTo(
      pixels / 2 + Math.cos(angle - 0.12) * pixels * 0.2,
      pixels / 2 + Math.sin(angle - 0.12) * pixels * 0.2
    );
    context.lineTo(pixels / 2 + Math.cos(angle) * pixels * 0.34, pixels / 2 + Math.sin(angle) * pixels * 0.34);
    context.lineTo(
      pixels / 2 + Math.cos(angle + 0.12) * pixels * 0.2,
      pixels / 2 + Math.sin(angle + 0.12) * pixels * 0.2
    );
    context.fill();
  };
  range(12).forEach(drawSunRay);
  context.restore();
}
