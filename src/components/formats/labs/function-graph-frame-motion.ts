import * as THREE from "three";
import { constant, find, forEach } from "lodash-es";
import { match } from "ts-pattern";
import type { FrameRig } from "./function-graph-frame-scene";
import type { CellRig, ColumnRig } from "./function-graph-frame-cloth";

export interface FrameView {
  /** Keys `x>y` of the waxed cells. */
  readonly dots: Set<string>;
  /** Is the lamp behind the cloth on? */
  readonly isLightOn: boolean;
  /** The cell last waxed or lifted (the canting hovers there). */
  readonly focus: string | null;
  /** Dots per column. */
  readonly counts: Record<string, number>;
}

const EASE = 0.14;
const DIP_SECONDS = 0.55;
const TAG = { one: 0x2bb3a3, none: 0xe0603f, many: 0xe6be5c };

const tagColor = (dotCount: number) =>
  match(dotCount).with(0, constant(TAG.none)).with(1, constant(TAG.one)).otherwise(constant(TAG.many));

const rest = new THREE.Vector3();
const aim = new THREE.Vector3();

/** One frame of the batik frame: dots swell or melt away, the lamp fades, column tags light up, the canting follows. */
export function stepFrame(rig: FrameRig | null, view: FrameView, elapsed: number) {
  if (!rig) return;
  const easeDot = (cell: CellRig) => {
    cell.dotScale += ((view.dots.has(cell.key) ? 1 : 0) - cell.dotScale) * EASE;
    cell.dot.scale.setScalar(Math.max(0.001, cell.dotScale));
  };
  forEach(rig.cells, easeDot);

  rig.glow += ((view.isLightOn ? 1 : 0) - rig.glow) * 0.08;
  rig.clothMaterial.emissiveIntensity = 0.32 * rig.glow;
  rig.waxMaterial.emissiveIntensity = 1.2 * rig.glow;
  rig.lamp.intensity = 5 * rig.glow;
  rig.bulbMaterial.emissiveIntensity = 0.1 + 1.6 * rig.glow;
  const easeColumnTag = (column: ColumnRig) => {
    column.tagScale += ((view.isLightOn ? 1 : 0) - column.tagScale) * EASE;
    column.tag.scale.setScalar(Math.max(0.001, column.tagScale));
    const color = tagColor(view.counts[column.x] ?? 0);
    column.material.color.setHex(color);
    column.material.emissive.setHex(color);
  };

  forEach(rig.columns, easeColumnTag);

  if (view.focus !== rig.lastFocus) {
    rig.lastFocus = view.focus;
    rig.dipAt = elapsed;
  }
  const cell = find(rig.cells, { key: view.focus ?? "" });
  rest.set(rig.width / 2 + 0.55, 0.6, 0.9);
  const target = cell ? aim.copy(cell.dot.position).add(new THREE.Vector3(0, 0.12, 0.18)) : rest;
  rig.canting.position.lerp(target, 0.1);
  const dipProgress = (elapsed - rig.dipAt) / DIP_SECONDS;
  rig.canting.position.y -= dipProgress >= 0 && dipProgress <= 1 ? Math.sin(Math.PI * dipProgress) * 0.012 : 0;
}
