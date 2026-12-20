import { constant, countBy, includes, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { INK } from "./inks";
import type { LedgerSpecification, SignProps, SlipProps, ThreadProps } from "./lontara-ledger-types";

const SIGN_X = 34;

const SLIP_X = 86;

/** y of row i in a centred column of n. */
const rowY = (index: number, rowCount: number) => 42 + (index - (rowCount - 1) / 2) * 15;

const SIGN = {
  leaf: { x: SIGN_X - 10, width: 20, height: 10, rx: 5 },
  rhombus: { stroke: INK.soft, strokeWidth: "1.1" },
} as const;

/** A sign on its lontar leaf: a pill with a small carved rhombus. */
function Sign({ y, isLost }: SignProps) {
  const signStroke = isLost ? INK.primary : INK.soft;
  const signStrokeWidth = isLost ? 2 : 1.5;
  const leafY = y - 5;
  const rhombusPath = `M${SIGN_X - 3} ${y} L${SIGN_X} ${y - 3} L${SIGN_X + 3} ${y} L${SIGN_X} ${y + 2.5}`;
  return (
    <g>
      <rect {...SIGN.leaf} y={leafY} stroke={signStroke} strokeWidth={signStrokeWidth} />
      <path d={rhombusPath} {...SIGN.rhombus} />
    </g>
  );
}

const SLIP = {
  paper: { x: SLIP_X - 10, width: 20, height: 10, rx: 1.5 },
  inkLines: { stroke: INK.soft, strokeWidth: "1" },
} as const;

/** A paper slip with two ink lines; `rim` marks it unreached (dashed gold) or reached twice (red). */
function Slip({ y, rim }: SlipProps) {
  const stroke = match(rim)
    .with("empty", constant(INK.gold))
    .with("clash", constant(INK.primary))
    .otherwise(constant(INK.soft));
  const slipStrokeWidth = rim ? 2 : 1.5;
  const slipDash = rim === "empty" ? "2.5 2" : undefined;
  const paperY = y - 5;
  const inkLinesPath = `M${SLIP_X - 6} ${y - 1.5} H${SLIP_X + 3} M${SLIP_X - 6} ${y + 1.8} H${SLIP_X + 5}`;
  return (
    <g>
      <rect {...SLIP.paper} y={paperY} stroke={stroke} strokeWidth={slipStrokeWidth} strokeDasharray={slipDash} />
      <path d={inkLinesPath} {...SLIP.inkLines} />
    </g>
  );
}

const THREAD_STRAND = { strokeWidth: "1.5" } as const;

/** A thread between the columns: f goes over (solid), the way back comes under (dashed). */
function Thread({ y1, y2, isOver, color }: ThreadProps) {
  const [startX, endX] = isOver ? [SIGN_X + 11, SLIP_X - 11] : [SLIP_X - 11, SIGN_X + 11];
  const mid = (y1 + y2) / 2 + (isOver ? -7 : 7);
  const threadDash = isOver ? undefined : "3 2";
  const strandPath = `M${startX} ${y1} Q60 ${mid} ${endX} ${y2}`;
  return <path d={strandPath} stroke={color} {...THREAD_STRAND} strokeDasharray={threadDash} />;
}

const LEDGER = {
  signsBox: { x: SIGN_X - 14, width: 28, rx: 3, stroke: INK.gold, strokeWidth: "1", opacity: 0.6 },
  slipsEdge: { stroke: INK.soft, strokeWidth: "1.6" },
  forthThread: { isOver: true, color: INK.soft },
  backThread: { isOver: false },
} as const;

const whenZero = () => "empty" as const;

const otherwiseClash = () => "clash" as const;

export function Ledger({ signs, slips, forth, back, fallback, lost = [] }: LedgerSpecification) {
  const crowd = countBy(forth ?? []);
  const rim = (index: number) =>
    forth === undefined
      ? undefined
      : match(crowd[index] ?? 0)
          .with(0, whenZero)
          .with(1, constant(undefined))
          .otherwise(otherwiseClash);
  const signsBox = { y: rowY(0, signs) - 9, height: (signs - 1) * 15 + 18 };
  const signFrame = signs > 0 ? <rect {...LEDGER.signsBox} {...signsBox} /> : null;
  const slipsEdgePath = `M${SLIP_X - 13} ${rowY(0, slips) - 8} V${rowY(slips - 1, slips) + 8} M${SLIP_X + 13} ${rowY(0, slips) - 8} V${rowY(slips - 1, slips) + 8}`;
  const slipFrame = slips > 0 ? <path d={slipsEdgePath} {...LEDGER.slipsEdge} /> : null;
  const renderForthThread = (slipIndex: number, index: number) => {
    const forthThreadKey = `f${index}`;
    const forthThread = { y1: rowY(index, signs) - 1, y2: rowY(slipIndex, slips) - 1 };
    return <Thread key={forthThreadKey} {...forthThread} {...LEDGER.forthThread} />;
  };
  const forthThreads = map(forth ?? [], renderForthThread);
  const createBackThread = (signIndex: number, innerIndex: number) => {
    const threadColor = innerIndex === fallback ? INK.gold : INK.secondary;
    const backThreadKey = `g${innerIndex}`;
    const backThread = { y1: rowY(innerIndex, slips) + 1.5, y2: rowY(signIndex, signs) + 1.5 };
    return signIndex < 0 ? null : (
      <Thread key={backThreadKey} {...backThread} {...LEDGER.backThread} color={threadColor} />
    );
  };
  const backThreads = map(back ?? [], createBackThread);
  const renderSignRow = (signIndex: number) => {
    const signRowKey = `s${signIndex}`;
    return <Sign key={signRowKey} y={rowY(signIndex, signs)} isLost={includes(lost, signIndex)} />;
  };
  const signRows = map(range(signs), renderSignRow);
  const renderSlipRow = (slipIndex: number) => {
    const slipRowKey = `p${slipIndex}`;
    return <Slip key={slipRowKey} y={rowY(slipIndex, slips)} rim={rim(slipIndex)} />;
  };
  const slipRows = map(range(slips), renderSlipRow);
  return (
    <g>
      {signFrame}
      {slipFrame}
      {forthThreads}
      {backThreads}
      {signRows}
      {slipRows}
    </g>
  );
}
