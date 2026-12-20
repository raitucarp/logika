import { wordInk } from "./word-ink";
import { type CutTone, TONE, CUT_LINE_SVG } from "./CutLineSvg-parts";

export const AXIS_HEIGHT = 30;

/** Label baselines above the row line: on its mark, and lifted (with a leader) when moved aside for a neighbour. */
const LABEL_Y = { near: 21, lifted: 30 };

interface AxisTickProps {
  readonly tickValue: number;
  readonly X: (number: number) => number;
  readonly height: number;
}

/** One tick of the number line, with a true minus sign. */
export function AxisTick({ tickValue, X, height }: AxisTickProps) {
  const tickText = tickValue < 0 ? `−${-tickValue}` : String(tickValue);
  const tickLine = { x1: X(tickValue), y1: height - AXIS_HEIGHT + 2, x2: X(tickValue), y2: height - AXIS_HEIGHT + 10 };
  const tickLabelY = height - 6;
  return (
    <g>
      <line {...tickLine} {...CUT_LINE_SVG.tickLine} />
      <text x={X(tickValue)} y={tickLabelY} {...CUT_LINE_SVG.tickLabel}>
        {tickText}
      </text>
    </g>
  );
}

interface MarkPinProps {
  readonly x: number;
  readonly rowY: (index: number) => number;
  readonly row: number;
  readonly labelX: number;
  readonly isLifted: boolean;
  readonly tone: CutTone;
  readonly text: string;
}

/** One labelled fraction, its name moved aside when a neighbour is close. */
export function MarkPin({ x, rowY, row, labelX, isLifted, tone, text }: MarkPinProps) {
  const leader = { x1: x, y1: rowY(row) - 17, x2: labelX, y2: rowY(row) - LABEL_Y.lifted + 3 };
  const pinStem = isLifted ? <line {...leader} stroke={TONE[tone]} {...CUT_LINE_SVG.leader} /> : null;
  const labelY = rowY(row) - (isLifted ? LABEL_Y.lifted : LABEL_Y.near);
  const markTipPath = `M${x} ${rowY(row) - 8} l-5 -8 h10 z`;
  return (
    <g>
      <path d={markTipPath} fill={TONE[tone]} {...CUT_LINE_SVG.markTip} />
      {pinStem}
      <text x={labelX} y={labelY} {...CUT_LINE_SVG.markLabel} fill={wordInk(TONE[tone])}>
        {text}
      </text>
    </g>
  );
}
