import * as THREE from "three";
import { flatMap, map, range } from "lodash-es";

/** Pencil lines of one column strip: its two edges and every row line. */
export function gridLines(rows: number, cellWidth: number, cellHeight: number, color: string) {
  const createYValue = (row: number) => row * cellHeight;
  const yValues = map(range(rows + 1), createYValue);
  const createRowLine = (y: number) => [0, y, 0.03, cellWidth, y, 0.03];
  const points = [
    ...flatMap(yValues, createRowLine),
    0,
    0,
    0.03,
    0,
    rows * cellHeight,
    0.03,
    cellWidth,
    0,
    0.03,
    cellWidth,
    rows * cellHeight,
    0.03,
  ];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  const lines = new THREE.LineSegments(
    geometry,
    new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55 })
  );
  lines.userData.noFrame = true;
  return lines;
}
