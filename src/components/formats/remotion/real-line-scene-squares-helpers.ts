import { HUE } from "./real-line-scene-kit";
import { FLOOR_BOX, MINI } from "./real-line-scene-squares-parts";

export const SQUARES_SCENE = {
  openSquare: { fill: HUE.open, stroke: HUE.open, strokeWidth: 2.5, strokeDasharray: "6 4" },
  arrowText: { y: 112 + MINI / 2, text: "→", color: HUE.gold, size: 22 },
  miniFloor: { y: 112 },
  pairText: { y: 214, size: 16 },
  gapText: { y: 238, color: HUE.teal, size: 15 },
  firstPanel: { ground: HUE.red, accent: HUE.yellow, opacity: 0.9 },
  secondPanel: { ground: HUE.yellow, accent: HUE.red, opacity: 0.85 },
  overlapBox: { fill: HUE.overlap, stroke: "#7A3A0A", strokeWidth: 2 },
  overlapText: { x: FLOOR_BOX.x + FLOOR_BOX.width / 2, y: FLOOR_BOX.y + FLOOR_BOX.width / 2 },
  firstCorner: { size: 15 },
  secondCorner: { size: 15 },
  floorText: { x: FLOOR_BOX.x + FLOOR_BOX.width / 2, y: FLOOR_BOX.y + FLOOR_BOX.width + 18, size: 16 },
  areasText: { x: 360, y: 46, size: 18, anchor: "start" },
  partsText: { x: 360, y: 76, color: HUE.overlap, size: 18, anchor: "start" },
  stopText: { x: 360, y: 284, color: HUE.gold, size: 17, anchor: "start" },
} as const;
