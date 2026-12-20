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
  readonly terrace: number;
  readonly group: THREE.Group;
  /** Show the landing ring over slot j (null hides it). */
  readonly setRing: (slot: number | null) => void;
  /** Where the hover marker sits for this terrace. */
  readonly anchor: THREE.Vector3;
}

type SignOfFunction = (terrace: number) => string;

export function buildTerraces(
  count: number,
  width: number,
  extension: Extents,
  palette: GamePalette,
  signOf: SignOfFunction,
  look: Look
) {
  const { plan } = look;
  const { ink, paper, inkSoft, sage } = palette;
  const { grid } = plan;
  const group = new THREE.Group();
  const padGeometry = new THREE.CylinderGeometry(0.3, 0.32, 0.04, 18);
  const padMaterial = makeRisoMaterial({ color: PAD, halftone: 0.25 });
  const createTerrace = (index: number): TerraceView => {
    const top = terraceTop(grid, index);
    const z = terraceZ(grid, index);
    const group = pickable(new THREE.Group(), { terrace: index });
    const block = makeBlock(
      extension.length,
      top + 0.05,
      grid.depth + 0.02,
      { color: STONE[index % 2], halftone: 0.4 },
      0.05
    );
    block.position.set(0, -0.05, z);
    const createPad = (step: number) => {
      const pad = shadowed(new THREE.Mesh(padGeometry, padMaterial), false, true);
      pad.position.set(slotX(grid, step, width), standY(grid, index) - 0.01, z);
      pad.scale.set(grid.body, 1, grid.body);
      return pad;
    };
    const pads = map(range(width), createPad);
    const sign = label(signOf(index), { color: ink, background: paper, border: inkSoft, size: plan.size });
    sign.position.set(plan.signX, standY(grid, index) + 0.1, z);
    const ring = makeMarker(sage, 0.36);
    ring.scale.setScalar(grid.body);
    ring.visible = false;
    group.add(block, sign, ring, ...pads);
    return {
      terrace: index,
      group,
      anchor: new THREE.Vector3(0, standY(grid, index), z),
      setRing: (slot) => {
        ring.visible = slot !== null;
        if (slot !== null) ring.position.set(slotX(grid, slot, width), standY(grid, index) + 0.02, z);
      },
    };
  };
  const terraces = map(range(1, count + 1), createTerrace);
  const addTerraceView = (terraceView: TerraceView) => group.add(terraceView.group);
  terraces.forEach(addTerraceView);
  return { group, terraces };
}
