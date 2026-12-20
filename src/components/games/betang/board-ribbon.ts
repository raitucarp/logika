import * as THREE from "three";
import { flatMap, map } from "lodash-es";
import type { Controls, Item, Ribbon } from "./ribbon-types";
import { flowRows } from "./layout";
import { type Plan } from "./plan";
import { GAP, ROW } from "./plan-rows";
import { createBoardLook } from "./board-look";

interface CreateRowInput {
  items: Item[];
}

interface LayRowInput {
  sprites: THREE.Sprite[];
  cells: number[];
}

const readX = ({ scale }: THREE.Sprite) => scale.x;

export type DrawFunction = () => THREE.Sprite[];

export interface BoardRibbonContext {
  make: ReturnType<typeof createBoardLook>["make"];
  chipWidth: Plan["chipWidth"];
  lay: ReturnType<typeof createBoardLook>["lay"];
  ribbonTop: number;
  textSize: Plan["textSize"];
  swap: (index: number, key: string, draw: DrawFunction) => void;
  innerWidth: Plan["board"]["innerWidth"];
  controlTop: number;
}

export const createBoardRibbon = ({
  make,
  chipWidth,
  lay,
  ribbonTop,
  textSize,
  swap,
  innerWidth,
  controlTop,
}: BoardRibbonContext) => {
  const showRibbon = (ribbon: Ribbon) => {
    const createRibbonSprites = () => {
      const chips = map(ribbon.chips, make);
      const tail = ribbon.tail ? [make(ribbon.tail)] : [];
      const readChipWidth = () => chipWidth;
      const cells = [...map(ribbon.chips, readChipWidth), ...map(tail, readX)];
      lay([...chips, ...tail], cells, ribbonTop - textSize * (ROW.turn + ROW.chip / 2));
      const turns = map(ribbon.turns, make);
      lay(turns, map(ribbon.turns, readChipWidth), ribbonTop - (textSize * ROW.turn) / 2);
      return [...turns, ...chips, ...tail];
    };
    return swap(1, JSON.stringify(ribbon), createRibbonSprites);
  };

  const showControls = (controls: Controls) => {
    const createControlSprites = () => {
      const createRow = ({ items }: CreateRowInput) => {
        const sprites = map(items, make);
        const measureControlCell = ({ cell }: Item, index: number) => Math.max(sprites[index].scale.x, cell ?? 0);
        const cells = map(items, measureControlCell);
        const describeControlRow = (index: number[]) => {
          const createSprite = (index: number) => sprites[index];
          const readCellWidth = (index: number) => cells[index];
          return { sprites: map(index, createSprite), cells: map(index, readCellWidth) };
        };
        return map(flowRows(cells, innerWidth, GAP), describeControlRow);
      };
      const rows = flatMap(controls.groups, createRow);
      const layRow = ({ sprites, cells }: LayRowInput, index: number) =>
        lay(sprites, cells, controlTop - textSize * ROW.control * (index + 0.5));
      rows.forEach(layRow);
      return flatMap(rows, "sprites");
    };
    return swap(2, JSON.stringify(controls), createControlSprites);
  };

  return { showRibbon, showControls };
};
