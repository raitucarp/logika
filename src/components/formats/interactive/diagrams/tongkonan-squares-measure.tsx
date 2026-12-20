import { map, range, round } from "lodash-es";
import { INK } from "./inks";
import { WOOD, Label } from "./tongkonan-squares-parts";

const MEASURE = {
  unit: { fill: WOOD, stroke: INK.primary, strokeWidth: "1" },
  diagonal: { stroke: INK.gold, strokeWidth: "1.6" },
  batten: { stroke: INK.soft, strokeWidth: "2.2", strokeOpacity: "0.35" },
  sevenFifths: { content: "7/5", color: INK.primary, size: 3.6 },
  threeHalves: { content: "3/2", color: INK.primary, size: 3.6 },
} as const;

/** Step 6 · the measuring panel of side 1 (S units), the batten on its diagonal and the ruler in tenths beside it. */
export function Measure() {
  const unitSide = 24;
  const originX = 74;
  const originY = 44;
  const direction = { x: Math.SQRT1_2, y: -Math.SQRT1_2 };
  const normal = { x: Math.SQRT1_2, y: Math.SQRT1_2 };
  const point = (distance: number, off: number) => ({
    x: round(originX + direction.x * distance * unitSide + normal.x * off, 2),
    y: round(originY + direction.y * distance * unitSide + normal.y * off, 2),
  });
  const end = point(1.6, 3);
  const renderIndex = (index: number) => {
    const first = point(index / 10, 2);
    const second = point(index / 10, index % 5 === 0 ? 5 : 4);
    const isHot = index === 14 || index === 15;
    const tickStroke = isHot ? INK.primary : INK.soft;
    const tickWidth = isHot ? 0.9 : 0.4;
    const tickPath = `M${first.x} ${first.y} L${second.x} ${second.y}`;
    return <path key={index} d={tickPath} stroke={tickStroke} strokeWidth={tickWidth} />;
  };
  const measureTicks = map(range(0, 17), renderIndex);
  const diagonalPath = `M${originX} ${originY} L${originX + unitSide} ${originY - unitSide}`;
  const battenPath = `M${point(0, 3).x} ${point(0, 3).y} L${end.x} ${end.y}`;
  const sevenFifths = { x: point(1.25, 11).x, y: point(1.25, 11).y };
  const threeHalves = { x: point(1.65, 9).x, y: point(1.65, 9).y };
  return (
    <>
      <rect x={originX} y={originY - unitSide} width={unitSide} height={unitSide} {...MEASURE.unit} />
      <path d={diagonalPath} {...MEASURE.diagonal} />
      <path d={battenPath} {...MEASURE.batten} />
      {measureTicks}
      <Label {...sevenFifths} {...MEASURE.sevenFifths} />
      <Label {...threeHalves} {...MEASURE.threeHalves} />
    </>
  );
}
