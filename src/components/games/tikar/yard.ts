import * as THREE from "three";
import { forEach, map, max, min } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { GROUND_TOP, type Layout } from "./layout";

/**
 * Static diorama around the loom: the packed-earth yard, a rinsing stream along
 * its front-left edge, dye jars (soga red, indigo, turmeric gold) beside the
 * customer, and trees at the side corners (never behind the loom, where the
 * HUD sits). Returns the points the camera framing must include. On phones
 * (`phone`: ground points under the panels) only the yard and the stream are
 * laid, around the panels; jars and trees are left out.
 */

const DYES = ["#b83b2a", "#1f5c6e", "#d9a032"];

function jar(color: string, dye: string) {
  const g = new THREE.Group();
  const body = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.42, 14), makeRisoMaterial({ color, halftone: 0.45 })));
  body.position.y = 0.21;
  const lip = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 6, 18), makeRisoMaterial({ color, halftone: 0.3 })));
  lip.rotation.x = -Math.PI / 2;
  lip.position.y = 0.42;
  const surface = new THREE.Mesh(new THREE.CircleGeometry(0.22, 18), makeRisoMaterial({ color: dye, halftone: 0.2, roughness: 0.3 }));
  surface.rotation.x = -Math.PI / 2;
  surface.position.y = 0.4;
  g.add(body, lip, surface);
  return g;
}

export function buildYard(layout: Layout, palette: GamePalette, phone: THREE.Vector3[] | null = null) {
  const { n } = layout;
  const group = new THREE.Group();
  const spots = phone ?? [layout.board, layout.customer, layout.vats, layout.rack, layout.bell];
  const xs = [-1.6, n + 0.2, ...map(spots, "x")];
  const zs = [-1.6, n + 0.2, ...map(spots, "z")];
  const [x0, x1, z0, z1] = [(min(xs) ?? 0) - 0.9, (max(xs) ?? n) + 0.9, (min(zs) ?? 0) - 0.9, (max(zs) ?? n) + 0.9];

  const ground = makeBlock(x1 - x0, 0.5, z1 - z0, { color: "#d8c49a", halftone: 0.35 }, 0.25);
  ground.position.set((x0 + x1) / 2, GROUND_TOP - 0.5, (z0 + z1) / 2);
  const bank = makeBlock(x1 - x0, 0.3, 1.1, { color: "#b9a77d", halftone: 0.4 }, 0.12);
  bank.position.set((x0 + x1) / 2, GROUND_TOP - 0.62, z1 + 0.55);
  const stream = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 - 0.3, 0.12, 0.8), makeWaterMaterial(palette.nila, palette.water, 1));
  stream.position.set((x0 + x1) / 2, GROUND_TOP - 0.3, z1 + 0.55);
  group.add(ground, bank, stream);

  forEach(phone ? [] : DYES, (dye, k) => {
    const j = jar(k === 1 ? "#8a5a3c" : palette.clay, dye);
    j.position.set(layout.vats.x + k * 0.62, GROUND_TOP, layout.vats.z - k * 0.12);
    group.add(j);
  });

  const trees = map(
    phone ? [] : [
      [x0 + 0.5, z1 - 0.5, 1.5],
      [x1 - 0.5, z0 + 0.5, 1.4],
      [x1 - 0.6, z1 - 0.7, 1.1],
      [x0 + 1.3, z1 - 0.3, 0.9],
    ],
    ([x, z, h]) => {
      const t = makeTree(palette.sage, "#7a5236", h);
      t.position.set(x, GROUND_TOP, z);
      t.rotation.y = x + z;
      group.add(t);
      return t.position.clone().setY(GROUND_TOP + h * 1.15);
    }
  );

  const corners = [
    new THREE.Vector3(x0, GROUND_TOP - 0.7, z1 + 1.1),
    new THREE.Vector3(x1, GROUND_TOP - 0.7, z1 + 1.1),
    new THREE.Vector3(x1, GROUND_TOP - 0.7, z0),
  ];
  return { group, points: [...trees, ...corners] };
}
