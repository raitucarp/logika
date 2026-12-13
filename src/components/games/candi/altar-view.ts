import * as THREE from "three";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeMarker, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { disposeObject, labelSprite, makeItemMesh } from "./item-view";
import { fill, setText, shortSetText } from "./text";
import type { AltarRule, CandiLabels, Coord, ItemKey } from "./types";

const STONE = "#a89c86";
const LOCKED = "#6f6a60";

export interface AltarView {
  group: THREE.Group;
  /** Show the current offering(s); `alert` lights the marker. */
  show: (items: ItemKey[], alert: boolean) => void;
}

/** Emblem per rule: a bead (∈ one element), a ring (⊆ a set), or both. */
function emblemFor(rule: AltarRule, palette: GamePalette) {
  const bead = () => new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), makeRisoMaterial({ color: palette.gold }));
  const ring = () => new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 8, 18), makeRisoMaterial({ color: palette.nila }));
  return match(rule)
    .with("anggota", () => [bead()])
    .with("bagian", () => [ring()])
    .with("anggota-bagian", () => [bead(), ring()])
    .with("kuasa", () => [])
    .exhaustive();
}

function makeBase(rule: AltarRule, locked: boolean, palette: GamePalette) {
  const tray = rule === "kuasa";
  const pedestal = tray
    ? shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.26, 16), makeRisoMaterial({ color: locked ? LOCKED : STONE })))
    : makeBlock(0.62, 0.36, 0.62, { color: STONE, halftone: 0.42 }, 0.05);
  if (tray) pedestal.position.y = 0.13;
  const topColor = tray ? (locked ? palette.inkSoft : palette.gold) : palette.clay;
  const top = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.4, 0.06, 20), makeRisoMaterial({ color: topColor })));
  top.position.y = tray ? 0.29 : 0.42;
  const emblems = emblemFor(rule, palette);
  emblems.forEach((e, i) => {
    e.position.set(0.33, 0.24, 0.33 - i * 0.2);
    e.rotation.y = Math.PI / 4;
  });
  return { parts: [pedestal, top, ...emblems], topY: top.position.y + 0.03 };
}

/** Altar or power-set tray on a tile; trays relabel themselves with their contents. */
export function makeAltar(at: Coord, rule: AltarRule, set: ItemKey[], locked: boolean, labels: CandiLabels, palette: GamePalette): AltarView {
  const group = new THREE.Group();
  group.position.set(at.x, 0, at.z);
  const base = makeBase(rule, locked, palette);
  const marker = makeMarker(rule === "kuasa" ? palette.soga : palette.gold, 0.5);
  group.add(...base.parts, marker);
  const tray = rule === "kuasa";
  const raised = (at.x + at.z) % 4 >= 2;
  if (!tray) {
    const sign = labelSprite(fill(labels[`sign.altar-${rule}`] ?? "", { G: setText(labels, set) }), palette, palette.clay, 0.26, "altar");
    sign.position.y = raised ? 1.65 : 1.25;
    group.add(sign);
  }
  const shown = new THREE.Group();
  group.add(shown);

  return {
    group,
    show: (items, alert) => {
      [...shown.children].forEach((child) => {
        shown.remove(child);
        disposeObject(child);
      });
      map(items, (key, i) => {
        const mesh = makeItemMesh(key, palette);
        const a = (i / Math.max(1, items.length)) * Math.PI * 2 + Math.PI / 4;
        const r = items.length > 1 ? 0.2 : 0;
        mesh.scale.setScalar(tray ? 0.72 : 1);
        mesh.position.set(Math.cos(a) * r, base.topY, Math.sin(a) * r);
        return mesh;
      }).forEach((mesh) => shown.add(mesh));
      if (tray) {
        // Full names for the diorama, one-letter names for crowded portrait courtyards.
        const border = locked ? palette.ink : palette.gold;
        const full = labelSprite(setText(labels, items), palette, border, 0.2, "tray");
        const brief = labelSprite(shortSetText(labels, items), palette, border, 0.2, "tray");
        brief.userData.short = true;
        brief.visible = false;
        [full, brief].forEach((label) => {
          label.position.y = raised ? 1.22 : 0.88;
          shown.add(label);
        });
      }
      marker.visible = alert;
    },
  };
}
