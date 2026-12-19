import React from "react";
import { filter, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { BOATS, Fleet, GLASS, GLYPHS, GlyphMark, LAMP, Sea, Tower, VALUES } from "./lighthouse-codes-parts";
import { INK } from "./inks";

const PATTERNS = {
  frame: { x: 56, width: 22, height: 11, rx: 2, stroke: INK.soft, strokeWidth: "1.2" },
  glyph: { x: 67 },
  litTower: { isLampLit: true },
  beam: { d: "M38 16 H52", stroke: INK.gold, strokeWidth: "1", opacity: 0.7 },
} as const;

function Patterns() {
  const patternRows = map(GLYPHS, (g, j) => {
    const frameY = 12 + j * 15;
    const glyphY = 17.5 + j * 15;
    return (
      <g key={g}>
        <rect {...PATTERNS.frame} y={frameY} />
        <GlyphMark glyph={g} {...PATTERNS.glyph} y={glyphY} />
      </g>
    );
  });
  return (
    <>
      <Sea />
      <Tower {...PATTERNS.litTower} />
      {patternRows}
      <path {...PATTERNS.beam} />
    </>
  );
}

const BOOK = {
  pageMark: { x: 85 },
  signal: { x: 64, width: 5, height: 5, rx: 1, stroke: INK.soft, strokeWidth: "0.6" },
  rule: { stroke: INK.soft, strokeWidth: "0.6" },
  covers: { d: "M22 70 L60 64 L98 70 L98 20 L60 14 L22 20 Z M60 14 V64", stroke: INK.soft, strokeWidth: "1.6" },
  lines: { d: "M28 30 H52 M28 38 H50 M28 46 H52 M28 54 H48", stroke: INK.soft, strokeWidth: "0.6", opacity: 0.6 },
} as const;

function Book() {
  const bookRows = map(VALUES, (v, i) => {
    const y = 24 + i * 9;
    const pageDash = v < 0 ? "2 2" : undefined;
    const pageGlyph = v >= 0 ? <GlyphMark glyph={GLYPHS[v]} {...BOOK.pageMark} y={y} /> : null;
    const signalY = y - 2.5;
    const rulePath = `M74 ${y + 3.5} H95`;
    return (
      <g key={i}>
        <rect {...BOOK.signal} y={signalY} fill={GLASS[i]} />
        <path d={rulePath} {...BOOK.rule} strokeDasharray={pageDash} />
        {pageGlyph}
      </g>
    );
  });
  return (
    <>
      <path {...BOOK.covers} />
      {bookRows}
      <path {...BOOK.lines} />
    </>
  );
}

const DARK_BUOYS = {
  buoy: { stroke: INK.soft, strokeWidth: "1.2" },
  knob: { cy: 46, r: 2.4, fill: INK.strong, stroke: INK.soft, strokeWidth: "0.8", opacity: 0.75 },
  arrow: { stroke: INK.primary, strokeWidth: "1.6" },
  towerShade: { opacity: 0.4 },
  darkFleet: { isDimmed: true },
} as const;

function DarkBuoys() {
  const dark = filter(range(BOATS.length), (i) => VALUES[i] < 0);
  const buoys = map(dark, (i) => {
    const x = BOATS[i].x - 7;
    const buoyPath = `M${x - 3} 79 h6 l-1 -5 h-4 Z M${x} 74 V48`;
    const arrowPath = `M${x} 40 V28 M${x - 3} 32 L${x} 27 L${x + 3} 32`;
    return (
      <g key={i}>
        <path d={buoyPath} {...DARK_BUOYS.buoy} />
        <circle cx={x} {...DARK_BUOYS.knob} />
        <path d={arrowPath} {...DARK_BUOYS.arrow} />
      </g>
    );
  });
  return (
    <>
      <Sea />
      <g {...DARK_BUOYS.towerShade}>
        <Tower />
      </g>
      <Fleet {...DARK_BUOYS.darkFleet} />
      {buoys}
    </>
  );
}

const BEAMS = {
  beam: { stroke: INK.gold, strokeWidth: "2", opacity: 0.85 },
  litTower: { isLampLit: true },
  darkFleet: { isDimmed: true },
} as const;

function Beams() {
  const beams = map(BOATS, (b, i) => {
    const beamPath = `M${LAMP.x} ${LAMP.y} L${b.x} ${b.y - 11}`;
    return VALUES[i] >= 0 ? <path key={i} d={beamPath} {...BEAMS.beam} /> : null;
  });
  return (
    <>
      <Sea />
      {beams}
      <Tower {...BEAMS.litTower} />
      <Fleet {...BEAMS.darkFleet} />
    </>
  );
}

const LIGHTHOUSE_CODES_STEPS_TOWER_SHADE = { opacity: 0.45 } as const;

export function LighthouseCodesDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => (
      <>
        <Sea />
        <Tower />
      </>
    ))
    .with(2, () => (
      <>
        <Sea />
        <g {...LIGHTHOUSE_CODES_STEPS_TOWER_SHADE}>
          <Tower />
        </g>
        <Fleet />
      </>
    ))
    .with(3, () => <Patterns />)
    .with(4, () => <Book />)
    .with(5, () => <DarkBuoys />)
    .otherwise(() => <Beams />);
}
