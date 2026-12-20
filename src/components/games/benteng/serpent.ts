import * as THREE from "three";
import { forEach, groupBy, map, range, toPairs } from "lodash-es";
import { makeBlock, makeTextSprite, shadowed } from "../engine";
import type { GamePalette } from "../engine/types";
import type { BeadKit } from "./beads";
import { SEA_EDGE } from "./frame";
import { markText } from "./look";
import type { PathGeometry } from "./path";
import { streamPreview } from "./unit-letters";
import type { Unit } from "./simulation-types";

interface UpdateLetterBodyInput {
  mesh: THREE.InstancedMesh<THREE.BufferGeometry, THREE.Material, THREE.InstancedMeshEventMap>;
  indices: number[];
}

/**
 * An infinite sequence a₁ a₂ a₃ … drawn as a serpent of letter beads that keeps
 * pouring out of the sea cave: the head carries a preview, the body is one
 * instanced mesh per letter, and beads still inside the cave stay hidden.
 */

const SPACING = 0.34;
const HIDDEN = new THREE.Matrix4().makeScale(0, 0, 0);

export interface SerpentView {
  readonly group: THREE.Group;
  readonly update: (unit: Unit, elapsed: number) => void;
}

export function makeSerpentView(unit: Unit, path: PathGeometry, palette: GamePalette, kit: BeadKit): SerpentView {
  const { make, geometry, material } = kit;
  const { night, paper, nila } = palette;
  const { label, beads } = unit;
  const group = new THREE.Group();
  const head = new THREE.Group();
  const skull = makeBlock(0.42, 0.3, 0.42, { color: night, halftone: 0.3 }, 0.12);
  skull.position.y = 0.16;
  const createEye = (offsetX: number) => {
    const eye = make("1", 0.5);
    eye.rotation.z = Math.PI / 2;
    eye.position.set(offsetX, 0.4, 0.2);
    return eye;
  };
  const eyes = map([-0.1, 0.1], createEye);
  const sign = makeTextSprite(streamPreview(label, beads), { background: paper, border: nila, size: 0.4 });
  sign.position.y = 0.95;
  head.add(skull, ...eyes, markText(sign));
  shadowed(head, true, false);
  group.add(head);
  const readBeadLetter = (index: number) => beads[index];

  const byLetter = toPairs(groupBy(range(beads.length), readBeadLetter));
  const createBody = ([letter, indices]: [string, number[]]) => {
    const mesh = new THREE.InstancedMesh(geometry(letter), material(letter), indices.length);
    mesh.castShadow = true;
    mesh.frustumCulled = false;
    group.add(mesh);
    return { mesh, indices };
  };
  const bodies = map(byLetter, createBody);

  const matrix = new THREE.Matrix4();
  const spot = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  const size = new THREE.Vector3(1.25, 1.25, 1.25);

  const update = (unit: Unit, elapsed: number) => {
    const at = path.at(unit.distance);
    head.position.set(at.x, 0.05 + Math.sin(elapsed * 3) * 0.04, at.z);
    sign.visible = at.x >= SEA_EDGE;
    const updateLetterBody = ({ mesh, indices }: UpdateLetterBodyInput) => {
      const placeSerpentBead = (index: number, slot: number) => {
        const beadDistance = unit.distance - (index + 1) * SPACING;
        const tile = path.at(beadDistance);
        spot.set(tile.x, 0.32 + Math.sin(elapsed * 4 - index * 0.6) * 0.06, tile.z);
        turn.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, elapsed + index * 0.4);
        mesh.setMatrixAt(slot, beadDistance < 0 ? HIDDEN : matrix.compose(spot, turn, size));
      };
      forEach(indices, placeSerpentBead);
      mesh.instanceMatrix.needsUpdate = true;
    };
    bodies.forEach(updateLetterBody);
  };
  update(unit, 0);
  return { group, update };
}
