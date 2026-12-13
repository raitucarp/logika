import * as THREE from "three";
import { forEach, groupBy, map, range, toPairs } from "lodash-es";
import { makeBlock, makeTextSprite, shadowed } from "../engine";
import type { GamePalette } from "../engine/types";
import type { BeadKit } from "./beads";
import { SEA_EDGE } from "./frame";
import { markText } from "./look";
import type { PathGeo } from "./path";
import { streamPreview } from "./rules";
import type { Unit } from "./sim-types";

/**
 * An infinite sequence a₁ a₂ a₃ … drawn as a serpent of letter beads that keeps
 * pouring out of the sea cave: the head carries a preview, the body is one
 * instanced mesh per letter, and beads still inside the cave stay hidden.
 */

const SPACING = 0.34;
const HIDDEN = new THREE.Matrix4().makeScale(0, 0, 0);

export interface SerpentView {
  group: THREE.Group;
  update: (unit: Unit, elapsed: number) => void;
}

export function makeSerpentView(unit: Unit, path: PathGeo, palette: GamePalette, kit: BeadKit): SerpentView {
  const group = new THREE.Group();
  const head = new THREE.Group();
  const skull = makeBlock(0.42, 0.3, 0.42, { color: palette.night, halftone: 0.3 }, 0.12);
  skull.position.y = 0.16;
  const eyes = map([-0.1, 0.1], (dx) => {
    const eye = kit.make("1", 0.5);
    eye.rotation.z = Math.PI / 2;
    eye.position.set(dx, 0.4, 0.2);
    return eye;
  });
  const sign = makeTextSprite(streamPreview(unit.label, unit.beads), { background: palette.paper, border: palette.nila, size: 0.4 });
  sign.position.y = 0.95;
  head.add(skull, ...eyes, markText(sign));
  shadowed(head, true, false);
  group.add(head);

  const byLetter = toPairs(groupBy(range(unit.beads.length), (k) => unit.beads[k]));
  const bodies = map(byLetter, ([letter, indices]) => {
    const mesh = new THREE.InstancedMesh(kit.geometry(letter), kit.material(letter), indices.length);
    mesh.castShadow = true;
    mesh.frustumCulled = false;
    group.add(mesh);
    return { mesh, indices };
  });

  const matrix = new THREE.Matrix4();
  const spot = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  const size = new THREE.Vector3(1.25, 1.25, 1.25);

  const update = (u: Unit, elapsed: number) => {
    const at = path.at(u.s);
    head.position.set(at.x, 0.05 + Math.sin(elapsed * 3) * 0.04, at.z);
    sign.visible = at.x >= SEA_EDGE;
    bodies.forEach(({ mesh, indices }) => {
      forEach(indices, (k, slot) => {
        const s = u.s - (k + 1) * SPACING;
        const p = path.at(s);
        spot.set(p.x, 0.32 + Math.sin(elapsed * 4 - k * 0.6) * 0.06, p.z);
        turn.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, elapsed + k * 0.4);
        mesh.setMatrixAt(slot, s < 0 ? HIDDEN : matrix.compose(spot, turn, size));
      });
      mesh.instanceMatrix.needsUpdate = true;
    });
  };
  update(unit, 0);
  return { group, update };
}
