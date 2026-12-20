import { map, max, times } from "lodash-es";
import { flowRows } from "./layout";
import type { Measure } from "./sprites";
import { startTexts } from "./text";
import type { Labels, ProgramRound, TileSpecification } from "./types";

/** Board rows, in units of the text size t. */
export const ROW = { pad: 0.4, title: 1.35, line: 1.2, turn: 1.0, chip: 1.35, gap: 0.3, control: 1.38 };

/** Gap between items in a row (world units). */
export const GAP = 0.16;

/** Program and palette items of a round, with the buttons flowed after the palette. */
export function controlRows(
  programRound: ProgramRound,
  labels: Labels,
  textSize: number,
  innerWidth: number,
  measure: Measure
) {
  const { tiles, starts, slots } = programRound;
  const measureTile = ({ text }: TileSpecification) => measure(text, textSize);
  const tileWidth = map(tiles, measureTile);
  const slotWidth = Math.max(max(tileWidth) ?? 0, measure(labels.slotEmpty, textSize));
  const measureStartText = (startText: string) => measure(startText, textSize);
  const startWidth = max(map(startTexts(labels, programRound), measureStartText)) ?? 0;
  const readSlotWidth = () => slotWidth;
  const program = flowRows([...(starts.length ? [startWidth] : []), ...times(slots, readSlotWidth)], innerWidth, GAP);
  const pairingAlternative = flowRows(
    [...tileWidth, measure(labels.btnRun, textSize), measure(labels.btnClear, textSize)],
    innerWidth,
    GAP
  );
  return { program, pairingAlternative, slotWidth };
}
