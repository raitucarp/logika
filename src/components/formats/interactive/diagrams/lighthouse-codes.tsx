import React from "react";
import { filter, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { BOATS, Fleet, GLASS, GLYPHS, GOLD, GlyphMark, INK, LAMP, RED, Sea, Tower, VALUES } from "./lighthouse-codes-parts";

function Patterns() {
  const patternRows = map(GLYPHS, (g, j) => (
    <g key={g}>
      <rect x={56} y={12 + j * 15} width={22} height={11} rx={2} stroke={INK} strokeWidth="1.2" />
      <GlyphMark glyph={g} x={67} y={17.5 + j * 15} />
    </g>
  ));
  return (
    <>
      <Sea />
      <Tower isLampLit />
      {patternRows}
      <path d="M38 16 H52" stroke={GOLD} strokeWidth="1" opacity={0.7} />
    </>
  );
}

function Book() {
  const bookRows = map(VALUES, (v, i) => {
    const y = 24 + i * 9;
    const pageDash = v < 0 ? "2 2" : undefined;
    const pageGlyph = v >= 0 ? <GlyphMark glyph={GLYPHS[v]} x={85} y={y} /> : null;
    return (
      <g key={i}>
        <rect x={64} y={y - 2.5} width={5} height={5} rx={1} fill={GLASS[i]} stroke={INK} strokeWidth="0.6" />
        <path d={`M74 ${y + 3.5} H95`} stroke={INK} strokeWidth="0.6" strokeDasharray={pageDash} />
        {pageGlyph}
      </g>
    );
  });
  return (
    <>
      <path d="M22 70 L60 64 L98 70 L98 20 L60 14 L22 20 Z M60 14 V64" stroke={INK} strokeWidth="1.6" />
      {bookRows}
      <path d="M28 30 H52 M28 38 H50 M28 46 H52 M28 54 H48" stroke={INK} strokeWidth="0.6" opacity={0.6} />
    </>
  );
}

function DarkBuoys() {
  const dark = filter(range(BOATS.length), (i) => VALUES[i] < 0);
  const buoys = map(dark, (i) => {
    const x = BOATS[i].x - 7;
    return (
      <g key={i}>
        <path d={`M${x - 3} 79 h6 l-1 -5 h-4 Z M${x} 74 V48`} stroke={INK} strokeWidth="1.2" />
        <circle cx={x} cy={46} r={2.4} fill="var(--ink-primary)" stroke={INK} strokeWidth="0.8" opacity={0.75} />
        <path d={`M${x} 40 V28 M${x - 3} 32 L${x} 27 L${x + 3} 32`} stroke={RED} strokeWidth="1.6" />
      </g>
    );
  });
  return (
    <>
      <Sea />
      <g opacity={0.4}><Tower /></g>
      <Fleet isDimmed />
      {buoys}
    </>
  );
}

function Beams() {
  const beams = map(BOATS, (b, i) => (VALUES[i] >= 0 ? <path key={i} d={`M${LAMP.x} ${LAMP.y} L${b.x} ${b.y - 11}`} stroke={GOLD} strokeWidth="2" opacity={0.85} /> : null));
  return (
    <>
      <Sea />
      {beams}
      <Tower isLampLit />
      <Fleet isDimmed />
    </>
  );
}

export function LighthouseCodesDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <><Sea /><Tower /></>)
    .with(2, () => <><Sea /><g opacity={0.45}><Tower /></g><Fleet /></>)
    .with(3, () => <Patterns />)
    .with(4, () => <Book />)
    .with(5, () => <DarkBuoys />)
    .otherwise(() => <Beams />);
}
