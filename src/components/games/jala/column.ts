import * as THREE from "three";
import { max } from "lodash-es";
import { groundAt, liftFor, toScreen, type Layout } from "./layout";

/**
 * The left column on shore: clue board lines, then the tool and hold signs,
 * stacked straight down the screen below the posts' name sign. Rows are
 * placed in screen units and converted back to world points standing on one
 * patch of land, so nothing in the column overlaps the bay.
 */

export const ROW = 0.42;

export interface Column {
  /** Ground point under the column (the land patch is built around it). */
  anchor: THREE.Vector3;
  /** World point of row `i`, shifted `dx` screen units to the right. */
  at: (i: number, dx?: number) => THREE.Vector3;
}

export function columnLayout(layout: Layout, nameSign: THREE.Sprite, widths: number[]): Column {
  const p = nameSign.position;
  const ns = toScreen(p.x, p.y, p.z);
  const bayLeft = -layout.rows / Math.SQRT2;
  const right = Math.min(ns.sx + nameSign.scale.x / 2, bayLeft - 0.25) - (layout.layers > 1 ? 0.6 : 0);
  const cx = right - (max(widths) ?? 2) / 2;
  const top = ns.sy - 0.5;
  const rowSy = (i: number) => top - i * ROW;
  const anchorSy = rowSy(widths.length - 1) - 0.55;
  const g = groundAt(cx, anchorSy);
  return {
    anchor: new THREE.Vector3(g.x, 0, g.z),
    at: (i, dx = 0) => {
      const d = dx / Math.SQRT2;
      return new THREE.Vector3(g.x + d, liftFor(rowSy(i) - anchorSy), g.z - d);
    },
  };
}
