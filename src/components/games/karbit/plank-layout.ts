import { flatMap, map, max, sortBy, sum } from "lodash-es";
import { Dimensions, GAP, PlanChoice, PLANK, PlankSpot, screenY, screenYOf, size, SIZE, wrap } from "./plan-sizes";

export interface PlankLayoutContext {
  textScale: PlanChoice["textScale"];
  dimensions: Dimensions;
  isBeside: PlanChoice["isBeside"];
  boardWidth: number;
  rowX1: number;
  rowX0: number;
  imanZ: number;
  boardHeight: number;
  cannonScale: number;
  textHeight: (textSize: number) => number;
  lineY: number[];
}

export const createPlankLayout = ({
  textScale,
  dimensions,
  isBeside,
  boardWidth,
  rowX1,
  rowX0,
  imanZ,
  boardHeight,
  cannonScale,
  textHeight,
  lineY,
}: PlankLayoutContext) => {
  const createWidth = (set: number[]) => {
    const scalePlankWidth = (textWidth: number) => Math.max(1.3, textWidth * textScale + 0.45);
    return map(set, scalePlankWidth);
  };

  const widths = map(dimensions.planks, createWidth);

  const columnWidth = isBeside ? Math.max(boardWidth, max(flatMap(widths)) ?? 0) : Math.max(rowX1 - rowX0, boardWidth);

  const boardX = isBeside ? rowX1 + 0.7 + columnWidth / 2 : (rowX0 + rowX1) / 2;

  const boardZ = isBeside
    ? imanZ
    : Math.max(imanZ + 0.7, (screenY * boardHeight + size * (imanZ + 0.25 * cannonScale) + 0.15) / size);

  const plateY = PLANK.height + 0.1 + textHeight(SIZE.button) / 2;

  const subBottom = screenYOf(lineY[0], boardZ) - (SIZE.sub * textScale) / 2;

  const plankZ0 = Math.max(boardZ + 0.55, (screenY * plateY + (SIZE.button * textScale) / 2 - subBottom + 0.15) / size);

  const rowStep = Math.max(PLANK.depth + 0.3, (SIZE.button * textScale + 0.22) / size);

  const layoutSet = (plankWidths: number[]): PlankSpot[] => {
    const createSpot = (indices: number[], otherIndex: number) => {
      const readPlankWidth = (index: number) => plankWidths[index];
      const total = sum(map(indices, readPlankWidth)) + GAP * (indices.length - 1);
      const placePlank = (ownIndex: number, index: number) => {
        const measurePlankAdvance = (index: number) => plankWidths[index] + GAP;
        const before = sum(map(indices.slice(0, index), measurePlankAdvance));
        return {
          ownIndex,
          spot: {
            x: boardX - total / 2 + before + plankWidths[ownIndex] / 2,
            z: plankZ0 + otherIndex * rowStep,
            width: plankWidths[ownIndex],
          },
        };
      };
      return map(indices, placePlank);
    };
    const spots = flatMap(wrap(plankWidths, columnWidth), createSpot);
    return map(sortBy(spots, "ownIndex"), "spot");
  };

  const planks = map(widths, layoutSet);

  return { boardX, boardZ, plateY, planks };
};
