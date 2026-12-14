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
  kind: ItemKind;
  sign: string;
  items: { id: string; text: string; she?: boolean }[];
  /** Ghost texts by ghost order (1, 2 to the right; −1, −2 to the left). */
  ghosts: Record<number, string>;
  empty: string;
  dots: string;
}

const tagStyle = (palette: GamePalette) => ({ color: palette.ink, background: palette.paper, border: palette.gold, size: SIZE.item });

function makeSlot(row: number, item: { id: string; text: string; she?: boolean }, i: number, kind: ItemKind, rp: RowPlan, x: number, palette: GamePalette) {
  const { id, text } = item;
  const group = pickable(new THREE.Group(), { item: { row, id } });
  group.position.set(x, 0, rp.z);
  const body = makeItem(kind, i, palette, item.she ?? i % 2 === 1);
  body.scale.setScalar(rp.s);
  body.rotation.y = kind === "tamu" ? 0 : (i * 0.7) % 1.2;
  const tag = label(text, tagStyle(palette));
  tag.position.set(0, rp.labelY, rp.labelZ);
  const mark = label(" ", { color: palette.soga, size: SIZE.item });
  mark.position.set(0, rp.h * 0.6 + 0.12, 0);
  mark.visible = false;
  const ring = makeMarker(palette.gold, 0.4);
  ring.visible = false;
  const { h, foot } = rp;
  ring.scale.setScalar(rp.s);
  group.add(body, tag, mark, ring, hitBox(rp.dx - 0.08, h + 0.45, foot * 2 + 0.35));
  const life = { t: Math.random() * 6, hot: false, hop: 9 };
  const anchor = (toward: "up" | "down") => new THREE.Vector3(x, toward === "down" ? 0.12 : Math.min(h, 0.4) * 0.7 + 0.06, rp.z + (toward === "down" ? foot : -foot));
  return {
    id,
    group,
    anchor,
    setText: (t: string) => {
      if (tag.userData.text === t) return;
      tag.userData.text = t;
      retext(tag, t, tagStyle(palette));
    },
    setRing: (color: string | null) => {
      ring.visible = color !== null;
      if (color) (ring.material as THREE.ShaderMaterial).uniforms?.uColor?.value.set(color);
    },
    setMark: (t: string | null) => {
      mark.visible = t !== null;
      if (t !== null && mark.userData.text !== t) {
        mark.userData.text = t;
        retext(mark, t, { color: palette.soga, size: SIZE.item });
      }
    },
    hop: () => (life.hop = 0),
    pose: (hot: boolean, dt: number) => {
      life.t += dt;
      life.hop += dt;
      const jump = Math.sin(Math.min(life.hop * 7, Math.PI)) * 0.18;
      body.position.y = (hot ? 0.06 : 0) + jump + (kind === "tamu" ? Math.sin(life.t * 1.6) * 0.012 : 0);
    },
  };
}

export type Slot = ReturnType<typeof makeSlot>;

export function makeRow(row: number, rp: RowPlan, c: RowContent, palette: GamePalette, tall: boolean, k: number) {
  const group = new THREE.Group();
  const slots = compact(map(rp.cells, (cell) => (cell.kind === "item" && c.items[cell.i] ? makeSlot(row, c.items[cell.i], cell.i, c.kind, rp, cell.x, palette) : null)));
  const extras = map(rp.cells, (cell) => {
    if (cell.kind === "ghost") {
      const g = new THREE.Group();
      g.position.set(cell.x, 0, rp.z);
      const body = makeItem(c.kind, Math.abs(cell.i) + c.items.length, palette);
      body.scale.setScalar(rp.s);
      fade(body, Math.abs(cell.i) === 1 ? 0.5 : 0.25);
      const text = c.ghosts[cell.i];
      const tag = text ? label(text, tagStyle(palette)) : null;
      if (tag) {
        tag.position.set(0, rp.labelY, rp.labelZ);
        tag.material.opacity = Math.abs(cell.i) === 1 ? 0.55 : 0.3;
      }
      g.add(body, ...(tag ? [tag] : []));
      return g;
    }
    if (cell.kind === "dots" || cell.kind === "empty") {
      const s = label(cell.kind === "dots" ? c.dots : c.empty, { color: palette.ink, size: cell.kind === "dots" ? SIZE.dots : SIZE.item });
      s.position.set(cell.x, cell.kind === "dots" ? 0.3 : 0.2, rp.z);
      return s;
    }
    return null;
  });
  const farCell = rp.cells.find((cell) => cell.kind === "far");
  const far = farCell ? makeSlot(row, { id: "far", text: " " }, 0, c.kind, rp, farCell.x, palette) : null;
  if (far) {
    far.group.userData.pick = false;
    far.group.visible = false;
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.06, 20), makeRisoMaterial({ color: "#c9a46a", halftone: 0.4 }));
    stand.position.set(farCell?.x ?? 0, -0.02, rp.z);
    group.add(stand);
  }
  const sign = tall ? null : label(c.sign, { color: palette.paper, background: palette.nila, border: palette.ink, size: SIZE.sign });
  sign?.position.set(rp.signX, 0.25, rp.z);
  addAll(group, ...map(slots, "group"), ...compact(extras), ...compact([far?.group, sign]));
  scaleText(group, k);
  const byId = new Map(map(slots, (s) => [s.id, s]));
  return { group, slots, byId, far };
}

export type RowView = ReturnType<typeof makeRow>;
