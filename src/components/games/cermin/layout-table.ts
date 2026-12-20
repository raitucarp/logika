import { constant, map, max, sum, take } from "lodash-es";
import { match } from "ts-pattern";
import { type ScreenBox } from "./frame";
import type { CabinetView } from "./cabinet";
import { COLUMN_GAP, countPlaqueRows, INDENT, MARK_ROOM, ROW_GAP, TABLE_GAP } from "./layout-helpers";

type SumRowsBeforeInput = 1 | 2;

/** The plaques that wrap, and the widest table that still fits. */
interface TableFit {
  wrapped: Set<string>;
  width: number;
}

export interface TableLayoutContext {
  cabs: CabinetView[];
  fit: TableFit;
}

export const createTableLayout = ({ cabs, fit }: TableLayoutContext) => {
  /** The table: plate column, then the line column (or the line on its own row under the plate). */
  const tableFor = (textHeight: number, { screenX1, screenX0, screenY1 }: ScreenBox, isWide: boolean) => {
    const measurePlateColumn = ({ plaque }: CabinetView) => plaque.plateWidth(textHeight);
    const plateColumn = max(map(cabs, measurePlateColumn)) ?? 0;
    const lineAt = plateColumn + COLUMN_GAP * textHeight;
    const wrapLongLine = ({ plaque, id }: CabinetView) =>
      lineAt + plaque.lineWidth(textHeight) * MARK_ROOM > fit.width && fit.wrapped.add(id);
    cabs.forEach(wrapLongLine);
    const createHang = ({ id }: CabinetView) => fit.wrapped.has(id);
    const hangs = map(cabs, createHang);
    const createWidth = ({ plaque }: CabinetView, index: number) => {
      const line = plaque.lineWidth(textHeight);
      const whenLineOfZero = () => plaque.plateWidth(textHeight);
      const isHangingLine = () => hangs[index];
      const whenHangingLine = () => Math.max(plaque.plateWidth(textHeight), INDENT * textHeight + line);
      return match(line)
        .when(constant(line === 0), whenLineOfZero)
        .when(isHangingLine, whenHangingLine)
        .otherwise(constant(lineAt + line));
    };
    const widths = map(cabs, createWidth);
    const width = Math.min(max(widths) ?? 0, fit.width);
    const rowHeight = textHeight * (1 + ROW_GAP);
    const counts = map(hangs, countPlaqueRows);
    const sumRowsBefore = (_: SumRowsBeforeInput, index: number) => sum(take(counts, index));
    const starts = map(counts, sumRowsBefore);
    const height = sum(counts) * rowHeight - ROW_GAP * textHeight;
    const x0 = match(isWide)
      .when(constant(isWide), constant(screenX1 + 2 * TABLE_GAP * textHeight))
      .when(constant(width > screenX1 - screenX0), constant((screenX0 + screenX1 - width) / 2))
      .otherwise(constant(screenX0));
    const top = isWide ? screenY1 : screenY1 + TABLE_GAP * textHeight + height;
    return {
      x0,
      lineAt,
      hangs,
      starts,
      rowHeight,
      top,
      box: { screenX0: x0, screenX1: x0 + width, screenY0: top - height, screenY1: top },
    };
  };

  return { tableFor };
};
