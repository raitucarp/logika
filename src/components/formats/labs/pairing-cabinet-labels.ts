import { clamp, forEach, size as sizeOf } from "lodash-es";
import { CELL_HEIGHT, DEPTH, compartmentX } from "./pairing-cabinet-props";
import { sizeTag } from "./pairing-cabinet-tag";
import { LABEL_GAP, cabinetBox } from "./pairing-cabinet-frame";
import { cellX, cellY, type CabinetRig, type DrawerRig } from "./pairing-cabinet-scene";
import type { PairingTag } from "./pairing-cabinet-tag";

const GAP = LABEL_GAP;
/** Compartment tags stand this far apart, in tag widths. */
const SPREAD = 1.12;

/** Sizes every tag to the rig's label height and sets the row numbers left of the cabinet and the column numbers above it. */
export function layoutLabels(rig: CabinetRig) {
  const labelHeight = rig.labelHeight;
  const box = cabinetBox(rig.size);
  const sizeDrawerTag = ({ tag }: DrawerRig) => sizeTag(tag, Math.min(labelHeight, CELL_HEIGHT * 0.92));
  forEach(rig.drawers, sizeDrawerTag);
  const placeRowTag = (rowTag: PairingTag, index: number) => {
    sizeTag(rowTag, labelHeight);
    rowTag.sprite.position.set(-box.half - GAP - (labelHeight * rowTag.aspect) / 2, cellY(rig.size, index), DEPTH / 2);
  };
  forEach(rig.rowTags, placeRowTag);
  const placeColumnTag = (tag: PairingTag, index: number) => {
    sizeTag(tag, labelHeight);
    tag.sprite.position.set(cellX(rig.size, index), box.top + GAP + labelHeight / 2, DEPTH / 2);
  };
  forEach(rig.columnTags, placeColumnTag);
}

/**
 * Lays the compartment tags of the open drawer in a row just above it (kept inside the framed area),
 * each with a leader line down to its compartment.
 */
export function layoutCompartments(rig: CabinetRig, host: DrawerRig) {
  const labelHeight = rig.labelHeight;
  const count = sizeOf(rig.compartmentTags);
  const step = labelHeight * 2 * SPREAD;
  const reach = Math.max(0, cabinetBox(rig.size).half + GAP + labelHeight * 1.5 - (count * step) / 2);
  const hostX = cellX(rig.size, host.second);
  const offset = clamp(hostX, -reach, reach) - hostX;
  const rowY = CELL_HEIGHT / 2 + GAP + labelHeight / 2;
  const placeCompartmentTag = (tag: PairingTag, index: number) => {
    sizeTag(tag, labelHeight);
    const x = offset + (index - (count - 1) / 2) * step;
    tag.sprite.position.set(x, rowY, 0.12);
    const line = rig.leaders[index];
    const position = line.geometry.getAttribute("position");
    position.setXYZ(0, x, rowY - labelHeight / 2, 0.12);
    position.setXYZ(1, compartmentX(index, count), -CELL_HEIGHT * 0.05, -DEPTH * 0.45);
    position.needsUpdate = true;
  };
  forEach(rig.compartmentTags, placeCompartmentTag);
}
