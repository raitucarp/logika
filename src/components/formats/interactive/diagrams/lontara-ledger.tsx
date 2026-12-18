import React from "react";
import { countBy, includes, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";

const RED = "var(--accent-primary)";
const GOLD = "var(--accent-gold)";
const INK = "var(--ink-secondary)";
const BLUE = "var(--accent-secondary)";
const SIGN_X = 34;
const SLIP_X = 86;

interface LedgerSpec {
  signs: number;
  slips: number;
  forth?: number[];
  back?: number[];
  fallback?: number;
  lost?: number[];
}

/** y of row i in a centred column of n. */
const rowY = (i: number, n: number) => 42 + (i - (n - 1) / 2) * 15;

/** A sign on its lontar leaf: a pill with a small carved rhombus. */
function Sign({ y, isLost }: { readonly y: number; readonly isLost: boolean }) {
  const signStroke = isLost ? RED : INK;
  const signStrokeWidth = isLost ? 2 : 1.5;
  return (
    <g>
      <rect x={SIGN_X - 10} y={y - 5} width={20} height={10} rx={5} stroke={signStroke} strokeWidth={signStrokeWidth} />
      <path d={`M${SIGN_X - 3} ${y} L${SIGN_X} ${y - 3} L${SIGN_X + 3} ${y} L${SIGN_X} ${y + 2.5}`} stroke={INK} strokeWidth="1.1" />
    </g>
  );
}

/** A paper slip with two ink lines; `rim` marks it unreached (dashed gold) or reached twice (red). */
function Slip({ y, rim }: { readonly y: number; readonly rim?: "empty" | "clash" }) {
  const stroke = match(rim)
    .with("empty", () => GOLD)
    .with("clash", () => RED)
    .otherwise(() => INK);
  const slipStrokeWidth = rim ? 2 : 1.5;
  const slipDash = rim === "empty" ? "2.5 2" : undefined;
  return (
    <g>
      <rect x={SLIP_X - 10} y={y - 5} width={20} height={10} rx={1.5} stroke={stroke} strokeWidth={slipStrokeWidth} strokeDasharray={slipDash} />
      <path d={`M${SLIP_X - 6} ${y - 1.5} H${SLIP_X + 3} M${SLIP_X - 6} ${y + 1.8} H${SLIP_X + 5}`} stroke={INK} strokeWidth="1" />
    </g>
  );
}

/** A thread between the columns: f goes over (solid), the way back comes under (dashed). */
function Thread({ y1, y2, isOver, color }: { readonly y1: number; readonly y2: number; readonly isOver: boolean; readonly color: string }) {
  const [xa, xb] = isOver ? [SIGN_X + 11, SLIP_X - 11] : [SLIP_X - 11, SIGN_X + 11];
  const mid = (y1 + y2) / 2 + (isOver ? -7 : 7);
  const threadDash = isOver ? undefined : "3 2";
  return <path d={`M${xa} ${y1} Q60 ${mid} ${xb} ${y2}`} stroke={color} strokeWidth="1.5" strokeDasharray={threadDash} />;
}

function Ledger({ signs, slips, forth, back, fallback, lost = [] }: LedgerSpec) {
  const crowd = countBy(forth ?? []);
  const rim = (j: number) =>
    forth === undefined ? undefined : match(crowd[j] ?? 0).with(0, () => "empty" as const).with(1, () => undefined).otherwise(() => "clash" as const);
  const signFrame = signs > 0 ? <rect x={SIGN_X - 14} y={rowY(0, signs) - 9} width={28} height={(signs - 1) * 15 + 18} rx={3} stroke={GOLD} strokeWidth="1" opacity={0.6} /> : null;
  const slipFrame = slips > 0 ? <path d={`M${SLIP_X - 13} ${rowY(0, slips) - 8} V${rowY(slips - 1, slips) + 8} M${SLIP_X + 13} ${rowY(0, slips) - 8} V${rowY(slips - 1, slips) + 8}`} stroke={INK} strokeWidth="1.6" /> : null;
  const forthThreads = map(forth ?? [], (j, i) => <Thread key={`f${i}`} y1={rowY(i, signs) - 1} y2={rowY(j, slips) - 1} isOver color={INK} />);
  const backThreads = map(back ?? [], (i, j) => {
    const threadColor = j === fallback ? GOLD : BLUE;
    return (i < 0 ? null : <Thread key={`g${j}`} y1={rowY(j, slips) + 1.5} y2={rowY(i, signs) + 1.5} isOver={false} color={threadColor} />);
  });
  const signRows = map(range(signs), (i) => <Sign key={`s${i}`} y={rowY(i, signs)} isLost={includes(lost, i)} />);
  const slipRows = map(range(slips), (j) => <Slip key={`p${j}`} y={rowY(j, slips)} rim={rim(j)} />);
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

/**
 * Steps follow the story: KA, NGKA, PA, MPA on their leaf (A); the letter's spellings with "fa" (E); t, injective;
 * the way back g with "fa" sent to the default PA; the sailors' rough table s with a right inverse h; the full dictionary.
 */
export function LontaraLedgerDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Ledger signs={4} slips={0} />)
    .with(2, () => <Ledger signs={0} slips={5} />)
    .with(3, () => <Ledger signs={4} slips={5} forth={[0, 1, 2, 3]} />)
    .with(4, () => <Ledger signs={4} slips={5} forth={[0, 1, 2, 3]} back={[0, 1, 2, 3, 2]} fallback={4} />)
    .with(5, () => <Ledger signs={4} slips={2} forth={[0, 0, 1, 1]} back={[0, 2]} lost={[1, 3]} />)
    .otherwise(() => <Ledger signs={4} slips={4} forth={[0, 1, 2, 3]} back={[0, 1, 2, 3]} />);
}
