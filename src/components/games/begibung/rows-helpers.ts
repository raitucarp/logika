import * as THREE from "three";
import { makeMarker, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { SIZE, type RowPlan } from "./plan";
import { makeItem } from "./props";
import { hitBox, label, retext } from "./sprites";
import type { ItemKind } from "./types";

export type Toward = "up" | "down";

export const tagStyle = ({ ink, paper, gold }: GamePalette) => ({
  color: ink,
  background: paper,
  border: gold,
  size: SIZE.item,
});

interface Item {
  readonly id: string;
  readonly text: string;
  readonly she?: boolean;
}

export function makeSlot(
  row: number,
  item: Item,
  index: number,
  kind: ItemKind,
  rowPlan: RowPlan,
  x: number,
  palette: GamePalette
) {
  const { soga, gold } = palette;
  const { id, text, she } = item;
  const group = pickable(new THREE.Group(), { item: { row, id } });
  group.position.set(x, 0, rowPlan.z);
  const body = makeItem(kind, index, palette, she ?? index % 2 === 1);
  body.scale.setScalar(rowPlan.itemScale);
  body.rotation.y = kind === "tamu" ? 0 : (index * 0.7) % 1.2;
  const tag = label(text, tagStyle(palette));
  tag.position.set(0, rowPlan.labelY, rowPlan.labelZ);
  const mark = label(" ", { color: soga, size: SIZE.item });
  mark.position.set(0, rowPlan.height * 0.6 + 0.12, 0);
  mark.visible = false;
  const ring = makeMarker(gold, 0.4);
  ring.visible = false;
  const { height, foot } = rowPlan;
  ring.scale.setScalar(rowPlan.itemScale);
  group.add(body, tag, mark, ring, hitBox(rowPlan.deltaX - 0.08, height + 0.45, foot * 2 + 0.35));
  const life = { age: Math.random() * 6, isHot: false, hop: 9 };
  const anchor = (toward: Toward) =>
    new THREE.Vector3(
      x,
      toward === "down" ? 0.12 : Math.min(height, 0.4) * 0.7 + 0.06,
      rowPlan.z + (toward === "down" ? foot : -foot)
    );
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
      life.age += deltaSeconds;
      life.hop += deltaSeconds;
      const jump = Math.sin(Math.min(life.hop * 7, Math.PI)) * 0.18;
      body.position.y = (isHot ? 0.06 : 0) + jump + (kind === "tamu" ? Math.sin(life.age * 1.6) * 0.012 : 0);
    },
  };
}
