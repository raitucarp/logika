import * as THREE from "three";
import { constant, map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeMarker, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { disposeObject, labelSprite, makeItemMesh } from "./item-view";
import { fill, setText, shortSetText } from "./text";
import type { AltarRule, CandiLabels, Coordinate, ItemKey } from "./types";

const STONE = "#a89c86";
const LOCKED = "#6f6a60";

export interface AltarView {
  readonly group: THREE.Group;
  /** Show the current offering(s); `alert` lights the marker. */
  readonly show: (items: ItemKey[], isAlert: boolean) => void;
}

const whenKuasa = () => [];

/** Emblem per rule: a bead (∈ one element), a ring (⊆ a set), or both. */
function emblemFor(rule: AltarRule, palette: GamePalette) {
  const { gold, nila } = palette;
  const bead = () => new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), makeRisoMaterial({ color: gold }));
  const ring = () => new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 8, 18), makeRisoMaterial({ color: nila }));
  const whenAnggota = () => [bead()];
  const whenBagian = () => [ring()];
  const whenAnggotaBagian = () => [bead(), ring()];
  return match(rule)
    .with("anggota", whenAnggota)
    .with("bagian", whenBagian)
    .with("anggota-bagian", whenAnggotaBagian)
    .with("kuasa", whenKuasa)
    .exhaustive();
}

const placeEmblem = (
  {
    position,
    rotation,
  }:
    | THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>
    | THREE.Mesh<THREE.TorusGeometry, THREE.MeshStandardMaterial>,
  index: number
) => {
  position.set(0.33, 0.24, 0.33 - index * 0.2);
  rotation.y = Math.PI / 4;
};

function makeBase(rule: AltarRule, isLocked: boolean, palette: GamePalette) {
  const { inkSoft, gold, clay } = palette;
  const hasTray = rule === "kuasa";
  const pedestal = hasTray
    ? shadowed(
        new THREE.Mesh(
          new THREE.CylinderGeometry(0.3, 0.36, 0.26, 16),
          makeRisoMaterial({ color: isLocked ? LOCKED : STONE })
        )
      )
    : makeBlock(0.62, 0.36, 0.62, { color: STONE, halftone: 0.42 }, 0.05);
  if (hasTray) pedestal.position.y = 0.13;
  const whenTray = () => (isLocked ? inkSoft : gold);
  const topColor = match(hasTray).when(constant(hasTray), whenTray).otherwise(constant(clay));
  const top = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.4, 0.06, 20), makeRisoMaterial({ color: topColor }))
  );
  top.position.y = hasTray ? 0.29 : 0.42;
  const emblems = emblemFor(rule, palette);
  emblems.forEach(placeEmblem);
  return { parts: [pedestal, top, ...emblems], topY: top.position.y + 0.03 };
}

/** Altar or power-set tray on a tile; trays relabel themselves with their contents. */
export function makeAltar(
  at: Coordinate,
  rule: AltarRule,
  set: ItemKey[],
  isCurrentlyLocked: boolean,
  labels: CandiLabels,
  palette: GamePalette
): AltarView {
  const { soga, gold, clay, ink } = palette;
  const group = new THREE.Group();
  group.position.set(at.x, 0, at.z);
  const base = makeBase(rule, isCurrentlyLocked, palette);
  const marker = makeMarker(rule === "kuasa" ? soga : gold, 0.5);
  group.add(...base.parts, marker);
  const hasTray = rule === "kuasa";
  const isRaised = (at.x + at.z) % 4 >= 2;
  if (!hasTray) {
    const sign = labelSprite(
      fill(labels[`sign.altar-${rule}`] ?? "", { G: setText(labels, set) }),
      palette,
      clay,
      0.26,
      "altar"
    );
    sign.position.y = isRaised ? 1.65 : 1.25;
    group.add(sign);
  }
  const shown = new THREE.Group();
  group.add(shown);

  return {
    group,
    show: (items, isAlert) => {
      const removeShownLabel = (child: THREE.Object3D) => {
        shown.remove(child);
        disposeObject(child);
      };
      [...shown.children].forEach(removeShownLabel);
      const createMesh = (key: string, index: number) => {
        const mesh = makeItemMesh(key, palette);
        const angle = (index / Math.max(1, items.length)) * Math.PI * 2 + Math.PI / 4;
        const radius = items.length > 1 ? 0.2 : 0;
        mesh.scale.setScalar(hasTray ? 0.72 : 1);
        mesh.position.set(Math.cos(angle) * radius, base.topY, Math.sin(angle) * radius);
        return mesh;
      };
      const addShown = (mesh: THREE.Object3D) => shown.add(mesh);
      map(items, createMesh).forEach(addShown);
      if (hasTray) {
        // Full names for the diorama, one-letter names for crowded portrait courtyards.
        const border = isCurrentlyLocked ? ink : gold;
        const full = labelSprite(setText(labels, items), palette, border, 0.2, "tray");
        const brief = labelSprite(shortSetText(labels, items), palette, border, 0.2, "tray");
        brief.userData.short = true;
        brief.visible = false;
        const addRaisedLabel = (label: THREE.Sprite) => {
          label.position.y = isRaised ? 1.22 : 0.88;
          shown.add(label);
        };
        [full, brief].forEach(addRaisedLabel);
      }
      marker.visible = isAlert;
    },
  };
}
