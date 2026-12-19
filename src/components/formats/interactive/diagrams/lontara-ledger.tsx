import React from "react";
import { countBy, includes, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK } from "./inks";

const SIGN_X = 34;
const SLIP_X = 86;

interface LedgerSpec {
  signs: number;
  slips: number;
  forth?: readonly number[];
  back?: readonly number[];
  fallback?: number;
  lost?: readonly number[];
}

/** y of row i in a centred column of n. */
const rowY = (i: number, n: number) => 42 + (i - (n - 1) / 2) * 15;

const SIGN = {
  leaf: { x: SIGN_X - 10, width: 20, height: 10, rx: 5 },
  rhombus: { stroke: INK.soft, strokeWidth: "1.1" },
} as const;

/** A sign on its lontar leaf: a pill with a small carved rhombus. */
function Sign({ y, isLost }: { readonly y: number; readonly isLost: boolean }) {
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
function Slip({ y, rim }: { readonly y: number; readonly rim?: "empty" | "clash" }) {
  const stroke = match(rim)
    .with("empty", () => INK.gold)
    .with("clash", () => INK.primary)
    .otherwise(() => INK.soft);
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
function Thread({ y1, y2, isOver, color }: { readonly y1: number; readonly y2: number; readonly isOver: boolean; readonly color: string }) {
  const [xa, xb] = isOver ? [SIGN_X + 11, SLIP_X - 11] : [SLIP_X - 11, SIGN_X + 11];
  const mid = (y1 + y2) / 2 + (isOver ? -7 : 7);
  const threadDash = isOver ? undefined : "3 2";
  const strandPath = `M${xa} ${y1} Q60 ${mid} ${xb} ${y2}`;
  return <path d={strandPath} stroke={color} {...THREAD_STRAND} strokeDasharray={threadDash} />;
}

const LEDGER = {
  signsBox: { x: SIGN_X - 14, width: 28, rx: 3, stroke: INK.gold, strokeWidth: "1", opacity: 0.6 },
  slipsEdge: { stroke: INK.soft, strokeWidth: "1.6" },
  forthThread: { isOver: true, color: INK.soft },
  backThread: { isOver: false },
} as const;

function Ledger({ signs, slips, forth, back, fallback, lost = [] }: LedgerSpec) {
  const crowd = countBy(forth ?? []);
  const rim = (j: number) =>
    forth === undefined
      ? undefined
      : match(crowd[j] ?? 0)
          .with(0, () => "empty" as const)
          .with(1, () => undefined)
          .otherwise(() => "clash" as const);
  const signsBox = { y: rowY(0, signs) - 9, height: (signs - 1) * 15 + 18 };
  const signFrame = signs > 0 ? <rect {...LEDGER.signsBox} {...signsBox} /> : null;
  const slipsEdgePath = `M${SLIP_X - 13} ${rowY(0, slips) - 8} V${rowY(slips - 1, slips) + 8} M${SLIP_X + 13} ${rowY(0, slips) - 8} V${rowY(slips - 1, slips) + 8}`;
  const slipFrame = slips > 0 ? <path d={slipsEdgePath} {...LEDGER.slipsEdge} /> : null;
  const forthThreads = map(forth ?? [], (j, i) => {
    const forthThreadKey = `f${i}`;
    const forthThread = { y1: rowY(i, signs) - 1, y2: rowY(j, slips) - 1 };
    return <Thread key={forthThreadKey} {...forthThread} {...LEDGER.forthThread} />;
  });
  const backThreads = map(back ?? [], (i, j) => {
    const threadColor = j === fallback ? INK.gold : INK.secondary;
    const backThreadKey = `g${j}`;
    const backThread = { y1: rowY(j, slips) + 1.5, y2: rowY(i, signs) + 1.5 };
    return i < 0 ? null : <Thread key={backThreadKey} {...backThread} {...LEDGER.backThread} color={threadColor} />;
  });
  const signRows = map(range(signs), (i) => {
    const signRowKey = `s${i}`;
    return <Sign key={signRowKey} y={rowY(i, signs)} isLost={includes(lost, i)} />;
  });
  const slipRows = map(range(slips), (j) => {
    const slipRowKey = `p${j}`;
    return <Slip key={slipRowKey} y={rowY(j, slips)} rim={rim(j)} />;
  });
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

const LONTARA_LEDGER_STEPS = {
  signsAlone: { signs: 4, slips: 0 },
  slipsAlone: { signs: 0, slips: 5 },
  spelled: { signs: 4, slips: 5, forth: [0, 1, 2, 3] },
  spelledBack: { signs: 4, slips: 5, forth: [0, 1, 2, 3], back: [0, 1, 2, 3, 2], fallback: 4 },
  roughTable: { signs: 4, slips: 2, forth: [0, 0, 1, 1], back: [0, 2], lost: [1, 3] },
  fullDictionary: { signs: 4, slips: 4, forth: [0, 1, 2, 3], back: [0, 1, 2, 3] },
} as const;

/**
 * Steps follow the story: KA, NGKA, PA, MPA on their leaf (A); the letter's spellings with "fa" (E); t, injective;
 * the way back g with "fa" sent to the default PA; the sailors' rough table s with a right inverse h; the full dictionary.
 */
export function LontaraLedgerDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Ledger {...LONTARA_LEDGER_STEPS.signsAlone} />)
    .with(2, () => <Ledger {...LONTARA_LEDGER_STEPS.slipsAlone} />)
    .with(3, () => <Ledger {...LONTARA_LEDGER_STEPS.spelled} />)
    .with(4, () => <Ledger {...LONTARA_LEDGER_STEPS.spelledBack} />)
    .with(5, () => <Ledger {...LONTARA_LEDGER_STEPS.roughTable} />)
    .otherwise(() => <Ledger {...LONTARA_LEDGER_STEPS.fullDictionary} />);
}
