import * as THREE from "three";
import { compact, map } from "lodash-es";
import { makeMarker, makeRisoMaterial, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { SIZE, type RowPlan } from "./plan";
import { fade, makeItem } from "./props";
import { hitBox, label, retext, scaleText } from "./sprites";
import type { ItemKind } from "./types";
import { addAll } from "@/lib/three-add";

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

const tagStyle = ({ ink, paper, gold }: GamePalette) => ({ color: ink, background: paper, border: gold, size: SIZE.item });

function makeSlot(row: number, item: { readonly id: string; readonly text: string; readonly she?: boolean }, index: number, kind: ItemKind, rowPlan: RowPlan, x: number, palette: GamePalette) {
  const { soga, gold } = palette;
  const { id, text, she } = item;
  const group = pickable(new THREE.Group(), { item: { row, id } });
  group.position.set(x, 0, rowPlan.z);
  const body = makeItem(kind, index, palette, she ?? index % 2 === 1);
  body.scale.setScalar(rowPlan.s);
  body.rotation.y = kind === "tamu" ? 0 : (index * 0.7) % 1.2;
  const tag = label(text, tagStyle(palette));
  tag.position.set(0, rowPlan.labelY, rowPlan.labelZ);
  const mark = label(" ", { color: soga, size: SIZE.item });
  mark.position.set(0, rowPlan.h * 0.6 + 0.12, 0);
  mark.visible = false;
  const ring = makeMarker(gold, 0.4);
  ring.visible = false;
  const { h, foot } = rowPlan;
  ring.scale.setScalar(rowPlan.s);
  group.add(body, tag, mark, ring, hitBox(rowPlan.dx - 0.08, h + 0.45, foot * 2 + 0.35));
  const life = { t: Math.random() * 6, isHot: false, hop: 9 };
  const anchor = (toward: "up" | "down") => new THREE.Vector3(x, toward === "down" ? 0.12 : Math.min(h, 0.4) * 0.7 + 0.06, rowPlan.z + (toward === "down" ? foot : -foot));
  return {
    id,
    group,
    anchor,
    setText: (text: string) => {
      if (tag.userData.text === text) return;
      tag.userData.text = text;
      retext(tag, text, tagStyle(palette));
    },
    setRing: (color: string | null) => {
      ring.visible = color !== null;
      if (color) ring.material.uniforms?.uColor?.value.set(color);
    },
    setMark: (text: string | null) => {
      mark.visible = text !== null;
      if (text !== null && mark.userData.text !== text) {
        mark.userData.text = text;
        retext(mark, text, { color: soga, size: SIZE.item });
      }
    },
    hop: () => (life.hop = 0),
    pose: (isHot: boolean, deltaSeconds: number) => {
      life.t += deltaSeconds;
      life.hop += deltaSeconds;
      const jump = Math.sin(Math.min(life.hop * 7, Math.PI)) * 0.18;
      body.position.y = (isHot ? 0.06 : 0) + jump + (kind === "tamu" ? Math.sin(life.t * 1.6) * 0.012 : 0);
    },
  };
}

export type Slot = ReturnType<typeof makeSlot>;

export function makeRow(row: number, rowPlan: RowPlan, rowContent: RowContent, palette: GamePalette, isTall: boolean, k: number) {
  const { ink, paper, nila } = palette;
  const { items, ghosts, dots, empty } = rowContent;
  const { cells, s, labelY, labelZ, signX } = rowPlan;
  const group = new THREE.Group();
  const slots = compact(map(cells, ({ kind, i, x }) => (kind === "item" && items[i] ? makeSlot(row, items[i], i, rowContent.kind, rowPlan, x, palette) : null)));
  const extras = map(cells, (cell) => {
    const { kind, i } = cell;
    if (kind === "ghost") {
      const group = new THREE.Group();
      group.position.set(cell.x, 0, rowPlan.z);
      const body = makeItem(rowContent.kind, Math.abs(i) + items.length, palette);
      body.scale.setScalar(s);
      fade(body, Math.abs(i) === 1 ? 0.5 : 0.25);
      const text = ghosts[i];
      const tag = text ? label(text, tagStyle(palette)) : null;
      if (tag) {
        tag.position.set(0, labelY, labelZ);
        tag.material.opacity = Math.abs(i) === 1 ? 0.55 : 0.3;
      }
      group.add(body, ...(tag ? [tag] : []));
      return group;
    }
    if (kind === "dots" || kind === "empty") {
      const sprite = label(kind === "dots" ? dots : empty, { color: ink, size: kind === "dots" ? SIZE.dots : SIZE.item });
      sprite.position.set(cell.x, kind === "dots" ? 0.3 : 0.2, rowPlan.z);
      return sprite;
    }
    return null;
  });
  const farCell = cells.find(({ kind }) => kind === "far");
  const far = farCell ? makeSlot(row, { id: "far", text: " " }, 0, rowContent.kind, rowPlan, farCell.x, palette) : null;
  if (far) {
    far.group.userData.pick = false;
    far.group.visible = false;
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.06, 20), makeRisoMaterial({ color: "#c9a46a", halftone: 0.4 }));
    stand.position.set(farCell?.x ?? 0, -0.02, rowPlan.z);
    group.add(stand);
  }
  const sign = isTall ? null : label(rowContent.sign, { color: paper, background: nila, border: ink, size: SIZE.sign });
  sign?.position.set(signX, 0.25, rowPlan.z);
  addAll(group, ...map(slots, "group"), ...compact(extras), ...compact([far?.group, sign]));
  scaleText(group, k);
  const byId = new Map(map(slots, (slot) => [slot.id, slot]));
  return { group, slots, byId, far };
}

export type RowView = ReturnType<typeof makeRow>;
