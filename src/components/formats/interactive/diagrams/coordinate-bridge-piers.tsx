import { flatMap, map, range } from "lodash-es";
import { INK, NO_OUTLINE, washOf } from "./inks";

interface RenderGridTileInput {
  row: number;
  column: number;
}

const TWO_PIERS = {
  rowLamp: { cx: "24", r: "4.5", fill: INK.primary, stroke: NO_OUTLINE },
  columnLamp: { cy: "16", r: "4.5", fill: INK.secondary, stroke: NO_OUTLINE },
  rowPier: { d: "M24 16 V72", stroke: INK.primary, strokeWidth: "3.2", strokeLinecap: "round" },
  columnPier: { d: "M24 16 H106", stroke: INK.secondary, strokeWidth: "3.2", strokeLinecap: "round" },
} as const;

const renderRowLamp = (y: number) => <circle key={y} {...TWO_PIERS.rowLamp} cy={y} />;

const renderColumnLamp = (x: number) => <circle key={x} cx={x} {...TWO_PIERS.columnLamp} />;

/** Step 3 · two piers at right angles: A runs down the left side, B along the far side. */
export function TwoPiers() {
  const rowLamps = map([38, 58], renderRowLamp);
  const columnLamps = map([48, 72, 96], renderColumnLamp);
  return (
    <>
      <path {...TWO_PIERS.rowPier} />
      <path {...TWO_PIERS.columnPier} />
      {rowLamps}
      {columnLamps}
    </>
  );
}

const GRID_FLOOR = {
  tile: { width: "20", height: "16", rx: "3", stroke: INK.gold, strokeWidth: "1.2" },
  piers: { d: "M24 16 V72 M24 16 H106", stroke: INK.border, strokeWidth: "1.6" },
} as const;

const createCell = (index: number) => {
  const createPlank = (otherIndex: number) => ({ row: index, column: otherIndex });
  return map(range(3), createPlank);
};

const renderGridTile = ({ row, column }: RenderGridTileInput) => {
  const tileFill = washOf(row === 0 ? INK.primary : INK.secondary, 22 + column * 10);
  const tileKey = `${row}-${column}`;
  const tile = { x: 38 + column * 24, y: 28 + row * 20 };
  return <rect key={tileKey} {...tile} {...GRID_FLOOR.tile} fill={tileFill} />;
};

/** Step 4 · the bridge floor: one plank for every pair, 2 rows × 3 columns = 6 planks. */
export function GridFloor() {
  const cells = flatMap(range(2), createCell);
  const gridTiles = map(cells, renderGridTile);
  return (
    <>
      <path {...GRID_FLOOR.piers} />
      {gridTiles}
    </>
  );
}
