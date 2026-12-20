import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, makeTree, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { gridX, GRID_Z } from "./plan";
import type { Specification } from "./types";

/**
 * Around the window (never framed by the camera): the cone of Gunung
 * Kerinci behind the north slope with a thin plume, shade trees at the ends
 * of the terraces, and the tea factory on its bridge over the ravine at the
 * origin, with the turntable where every rail begins and Nek Saniah beside it.
 */

const ROCK = "#6d6a63";
const ROOF = "#7b4a2c";
const BARK = "#5e3720";

function volcano(palette: GamePalette) {
  const cone = shadowed(
    new THREE.Mesh(new THREE.ConeGeometry(4.2, 4.4, 22, 1, true), makeRisoMaterial({ color: ROCK, halftone: 0.5 }))
  );
  cone.position.y = 2.2;
  const skirt = shadowed(
    new THREE.Mesh(
      new THREE.ConeGeometry(4.3, 2, 22, 1, true),
      makeRisoMaterial({ color: palette.sage, halftone: 0.5 })
    )
  );
  skirt.position.y = 1;
  return addAll(new THREE.Group(), cone, skirt);
}

/**
 * The factory on its bridge: a round drying house standing right on ⟨0, 0⟩
 * (rails leave it in every direction), its roof and chimney, the turntable
 * under it and Nek Saniah on the deck.
 */
function factory(palette: GamePalette) {
  const { inkSoft, paperDeep, soga, nila, clay } = palette;
  const deck = makeBlock(1.5, 0.12, 1.2, { color: "#8a6a48", halftone: 0.4 }, 0.04);
  deck.position.set(0, -0.12, 0);
  const turntable = shadowed(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.4, 0.06, 24),
      makeRisoMaterial({ color: inkSoft, halftone: 0.3, metalness: 0.3 })
    )
  );
  turntable.position.set(0, 0.03, 0);
  const house = shadowed(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.28, 0.4, 16),
      makeRisoMaterial({ color: paperDeep, halftone: 0.3 })
    )
  );
  house.position.set(0, 0.26, 0);
  const roof = shadowed(
    new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.24, 16), makeRisoMaterial({ color: ROOF, halftone: 0.4 }))
  );
  roof.position.set(0, 0.58, 0);
  const chimney = makeBlock(0.08, 0.36, 0.08, { color: soga, halftone: 0.4 }, 0.02);
  chimney.position.set(0.12, 0.5, -0.08);
  const saniah = makeFigure(nila, clay);
  saniah.scale.setScalar(0.62);
  saniah.position.set(-0.55, 0, 0.32);
  return { group: addAll(new THREE.Group(), deck, turntable, house, roof, chimney, saniah), saniah };
}

export function buildScenery(specification: Specification, palette: GamePalette) {
  const { paper, sage } = palette;
  const [minimumLeaves, maximumLeaves] = specification.window.leaves;
  const [, maximumWater] = specification.window.water;
  const mountain = volcano(palette);
  mountain.position.set(((minimumLeaves + maximumLeaves) / 2) * gridX - 2, -0.3, -(maximumWater + 6) * GRID_Z);
  const plume = new THREE.Mesh(
    new THREE.SphereGeometry(0.6, 12, 10),
    makeRisoMaterial({ color: paper, halftone: 0.2, transparent: true, opacity: 0.6 })
  );
  plume.position.set(mountain.position.x, 4.6, mountain.position.z);
  const spots: [number, number][] = [
    [minimumLeaves - 1.8, -1.2],
    [minimumLeaves - 2.2, -(maximumWater - 1) * GRID_Z],
    [maximumLeaves + 1.8, -1.6],
    [maximumLeaves + 2.1, -(maximumWater + 0.2) * GRID_Z],
  ];
  const createTree = ([x, z]: [number, number], index: number) => {
    const tree = makeTree(index % 2 ? sage : "#5f8a4c", BARK, 1.5 + (index % 2) * 0.4);
    tree.position.set(x * gridX, -0.15, z);
    return tree;
  };
  const trees = map(spots, createTree);
  const works = factory(palette);
  const group = addAll(new THREE.Group(), mountain, plume, ...trees, works.group);
  const tick = (elapsed: number) => {
    plume.position.y = 4.6 + Math.sin(elapsed * 0.4) * 0.15;
    plume.scale.setScalar(1 + Math.sin(elapsed * 0.7) * 0.1);
    works.saniah.rotation.y = 0.5 + Math.sin(elapsed * 0.5) * 0.3;
  };
  return { group, tick };
}
