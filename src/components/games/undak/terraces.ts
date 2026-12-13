import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, makeMarker, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { slotX, standY, terraceTop, terraceZ, type Extents } from "./layout";
import type { Look } from "./look";
import { label } from "./sprites";

/**
 * The stepped sanctuary of one round: `terraces` stone steps climbing back up
 * the hill, each with `width` offering pads, its name sign at the left end
 * (part of the click target) and a pulsing ring that shows where the stone in
 * hand would land when hints are on.
 */

const STONE = ["#c4b392", "#b4a382"];
const PAD = "#e6d9b8";

export interface TerraceView {
  k: number;
  group: THREE.Group;
  /** Show the landing ring over slot j (null hides it). */
  setRing: (slot: number | null) => void;
  /** Where the hover marker sits for this terrace. */
  anchor: THREE.Vector3;
}

export function buildTerraces(count: number, width: number, ext: Extents, palette: GamePalette, signOf: (k: number) => string, look: Look) {
  const g = look.grid;
  const group = new THREE.Group();
  const padGeo = new THREE.CylinderGeometry(0.3, 0.32, 0.04, 18);
  const padMat = makeRisoMaterial({ color: PAD, halftone: 0.25 });
  const terraces = map(range(1, count + 1), (k): TerraceView => {
    const top = terraceTop(g, k);
    const z = terraceZ(g, k);
    const t = pickable(new THREE.Group(), { terrace: k });
    const block = makeBlock(ext.length, top + 0.05, g.depth + 0.02, { color: STONE[k % 2], halftone: 0.4 }, 0.05);
    block.position.set(0, -0.05, z);
    const pads = map(range(width), (j) => {
      const pad = shadowed(new THREE.Mesh(padGeo, padMat), false, true);
      pad.position.set(slotX(g, j, width), standY(g, k) - 0.01, z);
      pad.scale.set(g.body, 1, g.body);
      return pad;
    });
    const sign = label(signOf(k), { color: palette.ink, background: palette.paper, border: palette.inkSoft, size: look.text(0.22) });
    if (look.plan) sign.position.set(look.plan.signX, standY(g, k) + 0.1, z);
    else sign.position.set(-ext.length / 2 - 0.5, standY(g, k) + 0.18, z + 0.15);
    const ring = makeMarker(palette.sage, 0.36);
    ring.scale.setScalar(g.body);
    ring.visible = false;
    t.add(block, sign, ring, ...pads);
    return {
      k,
      group: t,
      anchor: new THREE.Vector3(0, standY(g, k), z),
      setRing: (slot) => {
        ring.visible = slot !== null;
        if (slot !== null) ring.position.set(slotX(g, slot, width), standY(g, k) + 0.02, z);
      },
    };
  });
  terraces.forEach((t) => group.add(t.group));
  return { group, terraces };
}
