import * as THREE from "three";
import { clamp, forEach, size as sizeOf } from "lodash-es";
import { CELL_H, DEPTH, compartmentX, sizeTag } from "./pai-cabinet-props";
import { LABEL_GAP, cabinetBox } from "./pai-cabinet-frame";
import { cellX, cellY, type CabinetRig, type DrawerRig } from "./pai-cabinet-scene";

const GAP = LABEL_GAP;
/** Compartment tags stand this far apart, in tag widths. */
const SPREAD = 1.12;

/** Sizes every tag to the rig's label height and sets the row numbers left of the cabinet and the column numbers above it. */
export function layoutLabels(rig: CabinetRig) {
  const h = rig.labelH;
  const box = cabinetBox(rig.size);
  forEach(rig.drawers, (d) => sizeTag(d.tag, Math.min(h, CELL_H * 0.92)));
  forEach(rig.rowTags, (t, i) => {
    sizeTag(t, h);
    t.sprite.position.set(-box.half - GAP - (h * t.aspect) / 2, cellY(rig.size, i), DEPTH / 2);
  });
  forEach(rig.colTags, (t, i) => {
    sizeTag(t, h);
    t.sprite.position.set(cellX(rig.size, i), box.top + GAP + h / 2, DEPTH / 2);
  });
}

/**
 * Lays the compartment tags of the open drawer in a row just above it (kept inside the framed area),
 * each with a leader line down to its compartment.
 */
export function layoutCompartments(rig: CabinetRig, host: DrawerRig) {
  const h = rig.labelH;
  const count = sizeOf(rig.compTags);
  const step = h * 2 * SPREAD;
  const reach = Math.max(0, cabinetBox(rig.size).half + GAP + h * 1.5 - (count * step) / 2);
  const hostX = cellX(rig.size, host.m);
  const offset = clamp(hostX, -reach, reach) - hostX;
  const rowY = CELL_H / 2 + GAP + h / 2;
  forEach(rig.compTags, (t, k) => {
    sizeTag(t, h);
    const x = offset + (k - (count - 1) / 2) * step;
    t.sprite.position.set(x, rowY, 0.12);
    const line = rig.leaders[k];
    const pos = line.geometry.getAttribute("position") as THREE.BufferAttribute;
    pos.setXYZ(0, x, rowY - h / 2, 0.12);
    pos.setXYZ(1, compartmentX(k, count), -CELL_H * 0.05, -DEPTH * 0.45);
    pos.needsUpdate = true;
  });
}
