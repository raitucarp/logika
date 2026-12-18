import React from "react";
import { map, times } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";

/** The ikat dyes of the three woe: indigo, noni red, turmeric. */
const NILA = "#4a5bc4";
const MENGKUDU = "var(--accent-primary)";
const KUNYIT = "var(--accent-gold)";
const ROPE = "var(--accent-secondary)";
const INK = "var(--ink-secondary)";

const tint = (color: string, pct: number) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;

/** A Ngada house: stone footing, plank walls with an ikat band, and a tall steep thatch roof; floor at (x, y). */
function House({ x, y, dye, s = 1 }: { readonly x: number; readonly y: number; readonly dye: string; readonly s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-13 -11 L0 -34 L13 -11 Z" stroke={INK} strokeWidth="1.6" fill={tint("var(--accent-gold)", 14)} strokeLinejoin="round" />
      <rect x="-9" y="-11" width="18" height="9" rx="1" stroke={INK} strokeWidth="1.4" fill={tint(INK, 18)} />
      <path d="M-9 -9 H9" stroke={dye} strokeWidth="2.6" />
      <rect x="-12" y="-2" width="24" height="4" rx="1" stroke={INK} strokeWidth="1.2" fill={tint(INK, 30)} />
    </g>
  );
}

const Head = ({ d, color }: { readonly d: string; readonly color: string }) => <path d={d} stroke={color} strokeWidth="1.8" strokeLinejoin="round" />;

function LoopHouses() {
  return (
    <>
      <House x={38} y={70} dye={NILA} />
      <House x={82} y={70} dye={KUNYIT} />
      <path d="M34 36 C16 12 52 8 42 34" stroke={NILA} strokeWidth="2" />
      <Head d="M39 31 L42 35 L45 30" color={NILA} />
      <path d="M78 36 C68 8 104 12 86 34" stroke={KUNYIT} strokeWidth="2" />
      <Head d="M83 31 L86 35 L89 30" color={KUNYIT} />
    </>
  );
}

function TwoWayTitian() {
  return (
    <>
      <House x={24} y={72} dye={MENGKUDU} />
      <House x={96} y={72} dye={MENGKUDU} />
      <path d="M38 64 H82 M42 60 V68 M52 60 V68 M62 60 V68 M72 60 V68" stroke={INK} strokeWidth="1.3" />
      <path d="M28 36 Q60 8 92 36" stroke={MENGKUDU} strokeWidth="2" />
      <Head d="M87 32 L92 36 L86 37" color={MENGKUDU} />
      <path d="M92 44 Q60 26 28 44" stroke={ROPE} strokeWidth="2" />
      <Head d="M33 40 L28 44 L34 45" color={ROPE} />
    </>
  );
}

function ShortcutTrio() {
  return (
    <>
      <House x={22} y={78} dye={NILA} s={0.75} />
      <House x={60} y={60} dye={NILA} s={0.75} />
      <House x={98} y={78} dye={NILA} s={0.75} />
      <path d="M26 50 L52 38 M68 38 L94 50" stroke={ROPE} strokeWidth="2" />
      <Head d="M47 38 L52 38 L49 42" color={ROPE} />
      <Head d="M89 50 L94 50 L91 46" color={ROPE} />
      <path d="M20 46 Q60 -6 100 46" stroke={KUNYIT} strokeWidth="2.4" />
      <Head d="M97 40 L100 46 L94 44" color={KUNYIT} />
    </>
  );
}

function KinMats() {
  const spreads = [
    { cx: 60, cy: 24, dye: NILA, n: 4 },
    { cx: 30, cy: 60, dye: MENGKUDU, n: 3 },
    { cx: 90, cy: 60, dye: KUNYIT, n: 2 },
  ];
  const kinMats = map(spreads, (m) => {
    const matHouses = times(m.n, (j) => (
      <House key={j} x={m.cx + (j - (m.n - 1) / 2) * 11} y={m.cy + 8} dye={m.dye} s={0.42} />
    ));
    return (
      <g key={m.dye}>
        <ellipse cx={m.cx} cy={m.cy + 4} rx="26" ry="14" stroke={m.dye} strokeWidth="1.8" fill={tint(m.dye, 18)} />
        {matHouses}
      </g>
    );
  });
  return <>{kinMats}</>;
}

function NgadhuRow() {
  const ngadhuPosts = map([[30, NILA], [60, MENGKUDU], [90, KUNYIT]] as const, ([x, dye]) => (
    <g key={x}>
      <path d={`M${x - 14} 30 Q${x} 14 ${x + 14} 30 Z`} stroke={INK} strokeWidth="1.6" fill={tint("var(--accent-gold)", 16)} />
      <path d={`M${x} 30 V76`} stroke={INK} strokeWidth="2.4" />
      <path d={`M${x - 4} 50 H${x + 4} M${x - 4} 54 H${x + 4}`} stroke={dye} strokeWidth="2.4" />
    </g>
  ));
  return (
    <>
      <path d="M8 76 H112" stroke={INK} strokeWidth="1.8" />
      {ngadhuPosts}
    </>
  );
}

function WaterTurnJars() {
  const jars = map([[28, NILA], [60, MENGKUDU], [92, KUNYIT]] as const, ([x, dye]) => {
    const pourMarks = times(3, (j) => (
      <path key={j} d={`M${x - 8 + j * 8} 74 V${62 - j * 4}`} stroke={INK} strokeWidth="1.4" />
    ));
    return (
      <g key={x}>
        <path d={`M${x - 6} 34 H${x + 6} L${x + 4} 40 Q${x + 16} 52 ${x + 10} 70 H${x - 10} Q${x - 16} 52 ${x - 4} 40 Z`} stroke={INK} strokeWidth="1.6" fill={tint("var(--accent-primary)", 10)} />
        <path d={`M${x - 12} 52 H${x + 12}`} stroke={dye} strokeWidth="2.6" />
        {pourMarks}
      </g>
    );
  });
  return (
    <>
      <path d="M8 76 H112" stroke={INK} strokeWidth="1.8" />
      {jars}
    </>
  );
}

export function KinVillageDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <LoopHouses />)
    .with(2, () => <TwoWayTitian />)
    .with(3, () => <ShortcutTrio />)
    .with(4, () => <KinMats />)
    .with(5, () => <NgadhuRow />)
    .otherwise(() => <WaterTurnJars />);
}
