import { HUE } from "./rational-scene-kit";
import { centerX, centerY, FIRST_LIMIT, screenX, screenY, SECOND_LIMIT } from "./rational-scene-line-parts";

const RIM = centerX + (FIRST_LIMIT + 0.6) * screenX;

const LEFT_RIM = centerX - (FIRST_LIMIT + 0.6) * screenX;

export const LINE_SCENE = {
  zeroPeg: { stroke: HUE.warn, strokeWidth: "2" },
  peg: { r: 3, fill: HUE.muted },
  lightDot: { r: 6.5, fill: HUE.teal },
  strongDot: { r: 7, fill: HUE.gold },
  strongText: { color: HUE.gold, size: 15 },
  zeroBand: {
    x: centerX - (FIRST_LIMIT + 0.5) * screenX,
    y: centerY - 12,
    width: (2 * FIRST_LIMIT + 1) * screenX,
    height: 24,
    rx: 8,
    fill: HUE.warn,
    opacity: "0.18",
  },
  axis: {
    x1: centerX,
    y1: centerY - (SECOND_LIMIT + 0.5) * screenY,
    x2: centerX,
    y2: centerY + (SECOND_LIMIT + 0.5) * screenY,
    stroke: HUE.muted,
    strokeWidth: "1.2",
  },
  axisText: { x: RIM, y: centerY + 6, color: HUE.ink, size: 15, anchor: "start" },
  zeroText: { x: RIM, y: centerY + 30, color: HUE.warn, size: 15, anchor: "start" },
  verticalText: {
    x: centerX + 10,
    y: centerY - (SECOND_LIMIT + 0.5) * screenY + 2,
    color: HUE.ink,
    size: 15,
    anchor: "start",
  },
  strongTag: { x: LEFT_RIM, y: 96, color: HUE.gold, size: 15, anchor: "end" },
  lightTag: { x: LEFT_RIM, y: 122, color: HUE.teal, size: 15, anchor: "end" },
} as const;
