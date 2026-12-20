import { filter, map, range } from "lodash-es";
import { BOATS, Fleet, GLASS, GLYPHS, GlyphMark, Sea, Tower, VALUES } from "./lighthouse-codes-parts";
import { INK } from "./inks";

export const BOOK = {
  pageMark: { x: 85 },
  signal: { x: 64, width: 5, height: 5, rx: 1, stroke: INK.soft, strokeWidth: "0.6" },
  rule: { stroke: INK.soft, strokeWidth: "0.6" },
  covers: { d: "M22 70 L60 64 L98 70 L98 20 L60 14 L22 20 Z M60 14 V64", stroke: INK.soft, strokeWidth: "1.6" },
  lines: { d: "M28 30 H52 M28 38 H50 M28 46 H52 M28 54 H48", stroke: INK.soft, strokeWidth: "0.6", opacity: 0.6 },
} as const;

export const renderBookRow = (value: number, index: number) => {
  const y = 24 + index * 9;
  const pageDash = value < 0 ? "2 2" : undefined;
  const pageGlyph = value >= 0 ? <GlyphMark glyph={GLYPHS[value]} {...BOOK.pageMark} y={y} /> : null;
  const signalY = y - 2.5;
  const rulePath = `M74 ${y + 3.5} H95`;
  return (
    <g key={index}>
      <rect {...BOOK.signal} y={signalY} fill={GLASS[index]} />
      <path d={rulePath} {...BOOK.rule} strokeDasharray={pageDash} />
      {pageGlyph}
    </g>
  );
};

const DARK_BUOYS = {
  buoy: { stroke: INK.soft, strokeWidth: "1.2" },
  knob: { cy: 46, r: 2.4, fill: INK.strong, stroke: INK.soft, strokeWidth: "0.8", opacity: 0.75 },
  arrow: { stroke: INK.primary, strokeWidth: "1.6" },
  towerShade: { opacity: 0.4 },
  darkFleet: { isDimmed: true },
} as const;

const isDarkBoat = (index: number) => VALUES[index] < 0;

const renderBuoy = (boatIndex: number) => {
  const x = BOATS[boatIndex].x - 7;
  const buoyPath = `M${x - 3} 79 h6 l-1 -5 h-4 Z M${x} 74 V48`;
  const arrowPath = `M${x} 40 V28 M${x - 3} 32 L${x} 27 L${x + 3} 32`;
  return (
    <g key={boatIndex}>
      <path d={buoyPath} {...DARK_BUOYS.buoy} />
      <circle cx={x} {...DARK_BUOYS.knob} />
      <path d={arrowPath} {...DARK_BUOYS.arrow} />
    </g>
  );
};

export function DarkBuoys() {
  const dark = filter(range(BOATS.length), isDarkBoat);
  const buoys = map(dark, renderBuoy);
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
