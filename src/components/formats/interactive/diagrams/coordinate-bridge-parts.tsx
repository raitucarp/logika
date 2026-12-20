import { flatMap, map, range } from "lodash-es";
import { INK } from "./inks";

interface Point {
  x: number;
  y: number;
  z: number;
}

const LANTERN_CUBE = {
  lantern: { r: "4.6", stroke: INK.gold, strokeWidth: "1" },
  cubeEdges: {
    d: "M46 60 H72 L86 48 V22 H60 L46 34 Z M72 60 V34 H46 M72 34 L86 22",
    stroke: INK.border,
    strokeWidth: "1.2",
  },
} as const;

const createPoint = (z: number) => {
  const createLanternRow = (y: number) => {
    const createLanternPoint = (x: number) => ({ x, y, z });
    return map(range(2), createLanternPoint);
  };
  return flatMap(range(2), createLanternRow);
};

/** Step 5 · a lantern tower of 2 × 2 × 2 = 8 triples, drawn as an isometric cube. */
export function LanternCube() {
  const points = flatMap(range(2), createPoint);
  const isometric = ({ x, y, z }: Point) => ({
    centerX: 46 + x * 26 + z * 14,
    centerY: 60 - y * 26 - z * 12,
  });
  const renderCubeLantern = (point: Point) => {
    const { centerX, centerY } = isometric(point);
    const lanternFill = point.x === 0 ? INK.primary : INK.secondary;
    const lanternKey = `${point.x}${point.y}${point.z}`;
    return <circle key={lanternKey} cx={centerX} cy={centerY} {...LANTERN_CUBE.lantern} fill={lanternFill} />;
  };
  const cubeLanterns = map(points, renderCubeLantern);
  return (
    <>
      <path {...LANTERN_CUBE.cubeEdges} />
      {cubeLanterns}
    </>
  );
}
