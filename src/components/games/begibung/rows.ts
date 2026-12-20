import * as THREE from "three";
import { compact, map } from "lodash-es";
import { makeRisoMaterial } from "../engine";
import type { GamePalette } from "../engine";
import { SIZE, type RowPlan } from "./plan";
import { fade, makeItem } from "./props";
import { label, scaleText } from "./sprites";
import type { ItemKind } from "./types";
import { addAll } from "@/lib/three-add";
import type { Cell } from "./row-cells";
import { makeSlot, tagStyle, Toward } from "./rows-helpers";

interface ToSlotEntryResult {
  id: string;
  group: THREE.Group;
  anchor: (toward: Toward) => THREE.Vector3;
  setText: (text: string) => void;
  setRing: (color: string | null) => void;
  setMark: (text: string | null) => void;
  hop: () => number;
  pose: (isHot: boolean, deltaSeconds: number) => void;
}

/**
 * One row of the feast: its items with their name tags, the fading ghosts
 * and "…" of an endless row, the far slot where a named position appears,
 * and the row's sign (wide canvases). Each item has a ring at its foot
 * (selection, hints, mistakes) and a small mark beside its tag.
 */

export interface RowContent {
  readonly kind: ItemKind;
  readonly sign: string;
  readonly items: { readonly id: string; readonly text: string; readonly she?: boolean }[];
  /** Ghost texts by ghost order (1, 2 to the right; −1, −2 to the left). */
  readonly ghosts: Record<number, string>;
  readonly empty: string;
  readonly dots: string;
}

export type Slot = ReturnType<typeof makeSlot>;

const isFar = ({ kind }: Cell) => kind === "far";
const toSlotEntry = (slot: Slot): [string, ToSlotEntryResult] => [slot.id, slot];

export function makeRow(
  row: number,
  rowPlan: RowPlan,
  rowContent: RowContent,
  palette: GamePalette,
  isTall: boolean,
  textScale: number
) {
  const { ink, paper, nila } = palette;
  const { items, ghosts, dots, empty } = rowContent;
  const { cells, itemScale, labelY, labelZ, signX } = rowPlan;
  const group = new THREE.Group();
  const createSlot = ({ kind, index, x }: Cell) =>
    kind === "item" && items[index] ? makeSlot(row, items[index], index, rowContent.kind, rowPlan, x, palette) : null;
  const slots = compact(map(cells, createSlot));
  const createExtra = (cell: Cell) => {
    const { kind, index } = cell;
    if (kind === "ghost") {
      const group = new THREE.Group();
      group.position.set(cell.x, 0, rowPlan.z);
      const body = makeItem(rowContent.kind, Math.abs(index) + items.length, palette);
      body.scale.setScalar(itemScale);
      fade(body, Math.abs(index) === 1 ? 0.5 : 0.25);
      const text = ghosts[index];
      const tag = text ? label(text, tagStyle(palette)) : null;
      if (tag) {
        tag.position.set(0, labelY, labelZ);
        tag.material.opacity = Math.abs(index) === 1 ? 0.55 : 0.3;
      }
      group.add(body, ...(tag ? [tag] : []));
      return group;
    }
    if (kind === "dots" || kind === "empty") {
      const sprite = label(kind === "dots" ? dots : empty, {
        color: ink,
        size: kind === "dots" ? SIZE.dots : SIZE.item,
      });
      sprite.position.set(cell.x, kind === "dots" ? 0.3 : 0.2, rowPlan.z);
      return sprite;
    }
    return null;
  };
  const extras = map(cells, createExtra);
  const farCell = cells.find(isFar);
  const far = farCell ? makeSlot(row, { id: "far", text: " " }, 0, rowContent.kind, rowPlan, farCell.x, palette) : null;
  if (far) {
    far.group.userData.pick = false;
    far.group.visible = false;
    const stand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.4, 0.06, 20),
      makeRisoMaterial({ color: "#c9a46a", halftone: 0.4 })
    );
    stand.position.set(farCell?.x ?? 0, -0.02, rowPlan.z);
    group.add(stand);
  }
  const sign = isTall ? null : label(rowContent.sign, { color: paper, background: nila, border: ink, size: SIZE.sign });
  sign?.position.set(signX, 0.25, rowPlan.z);
  addAll(group, ...map(slots, "group"), ...compact(extras), ...compact([far?.group, sign]));
  scaleText(group, textScale);
  const byId = new Map(map(slots, toSlotEntry));
  return { group, slots, byId, far };
}

export type RowView = ReturnType<typeof makeRow>;
