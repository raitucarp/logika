import { flatMap, map, range } from "lodash-es";
import { seatOf, type PairingAlternativePlacement } from "../labs/pairing-alternative-math";
import { HUE } from "./pairing-alternative-scene-kit";
import * as Drawing from "@/components/ui/Drawing";

export const GRID = { x: 128, y: 136, width: 40, height: 30 };

export const ROWS = 5;

export const COLUMNS = 8;

export const FILL_SCENE = {
  columnNumber: { y: GRID.y - 10, textAnchor: "middle", fill: HUE.ink, fontSize: "14", fontWeight: "bold" },
  rowMark: { x: GRID.x - 18, radius: 7 },
  patternLabel: { x: GRID.x + COLUMNS * GRID.width + 10, fontSize: "14" },
  seatText: { textAnchor: "middle", fill: HUE.ink, fontSize: "15", fontWeight: "bold" },
  cellBox: { width: GRID.width - 2, height: GRID.height - 2, rx: "4", stroke: HUE.muted, strokeWidth: "1" },
  placeText: { x: 600, y: 186, fill: HUE.ink, fontSize: "17" },
  nextText: { x: 600, y: 216, fill: HUE.muted, fontSize: "15" },
  captionText: { x: GRID.x - 34, y: GRID.y - 26, fill: HUE.muted, fontSize: "13" },
  titleText: { x: 600, y: 150, fill: HUE.gold, fontSize: "19", fontWeight: "bold" },
  doneText: { x: 600, y: 262, fill: HUE.teal, fontSize: "18", fontWeight: "bold" },
} as const;

interface SeatCellsProps {
  readonly at: (seat: number) => PairingAlternativePlacement | undefined;
  readonly seatedCount: number;
}

/** The array of seats, filled in as the rowers sit down. */
export function SeatCells({ at, seatedCount }: SeatCellsProps) {
  const createSeatCell = (row: number) => {
    const renderIndex = (index: number) => {
      const seat = seatOf({ first: row, second: index });
      const placement = at(seat);
      const isShown = placement !== undefined && placement.order < seatedCount;
      const cellFill = placement?.order === seatedCount - 1 ? HUE.teal : "rgba(246,240,228,0.08)";
      const seatText = { x: GRID.x + index * GRID.width + GRID.width / 2, y: GRID.y + row * GRID.height + 20 };
      const seatNumber = isShown ? (
        <Drawing.Text {...seatText} {...FILL_SCENE.seatText}>
          {seat}
        </Drawing.Text>
      ) : null;
      const cellGroupKey = `${row}-${index}`;
      const cellBox = { x: GRID.x + index * GRID.width + 1, y: GRID.y + row * GRID.height + 1 };
      return (
        <Drawing.Group key={cellGroupKey}>
          <Drawing.Rectangle {...cellBox} {...FILL_SCENE.cellBox} fill={cellFill} />
          {seatNumber}
        </Drawing.Group>
      );
    };
    return map(range(COLUMNS), renderIndex);
  };
  const seatCells = flatMap(range(ROWS), createSeatCell);
  return <>{seatCells}</>;
}
