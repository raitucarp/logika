import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { BOATS, Fleet, GLYPHS, GlyphMark, LAMP, Sea, Tower, VALUES } from "./lighthouse-codes-parts";
import { INK } from "./inks";
import type { Glyph } from "./lighthouse-codes-parts";
import { BOOK, DarkBuoys, renderBookRow } from "./lighthouse-codes-pieces";

interface Boat {
  x: number;
  y: number;
}

const PATTERNS = {
  frame: { x: 56, width: 22, height: 11, rx: 2, stroke: INK.soft, strokeWidth: "1.2" },
  glyph: { x: 67 },
  litTower: { isLampLit: true },
  beam: { d: "M38 16 H52", stroke: INK.gold, strokeWidth: "1", opacity: 0.7 },
} as const;

const renderPatternRow = (glyph: Glyph, index: number) => {
  const frameY = 12 + index * 15;
  const glyphY = 17.5 + index * 15;
  return (
    <g key={glyph}>
      <rect {...PATTERNS.frame} y={frameY} />
      <GlyphMark glyph={glyph} {...PATTERNS.glyph} y={glyphY} />
    </g>
  );
};

function Patterns() {
  const patternRows = map(GLYPHS, renderPatternRow);
  return (
    <>
      <Sea />
      <Tower {...PATTERNS.litTower} />
      {patternRows}
      <path {...PATTERNS.beam} />
    </>
  );
}

function Book() {
  const bookRows = map(VALUES, renderBookRow);
  return (
    <>
      <path {...BOOK.covers} />
      {bookRows}
      <path {...BOOK.lines} />
    </>
  );
}

const BEAMS = {
  beam: { stroke: INK.gold, strokeWidth: "2", opacity: 0.85 },
  litTower: { isLampLit: true },
  darkFleet: { isDimmed: true },
} as const;

const createBeam = (boat: Boat, index: number) => {
  const beamPath = `M${LAMP.x} ${LAMP.y} L${boat.x} ${boat.y - 11}`;
  return VALUES[index] >= 0 ? <path key={index} d={beamPath} {...BEAMS.beam} /> : null;
};

function Beams() {
  const beams = map(BOATS, createBeam);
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

const whenOne = () => (
  <>
    <Sea />
    <Tower />
  </>
);
const whenTwo = () => (
  <>
    <Sea />
    <g {...LIGHTHOUSE_CODES_STEPS_TOWER_SHADE}>
      <Tower />
    </g>
    <Fleet />
  </>
);
const whenThree = () => <Patterns />;
const whenFour = () => <Book />;
const whenFive = () => <DarkBuoys />;
const otherwiseBeams = () => <Beams />;

export function LighthouseCodesDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseBeams);
}
