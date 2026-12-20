import * as THREE from "three";
import { map, times } from "lodash-es";
import { placeObject, type ObjectionMaterials } from "./sculpt-objection-materials";

const toProfilePoint = ([radius, y]: number[]) => new THREE.Vector2(radius, y);

const PROFILE = map(
  [
    [0.001, 0],
    [0.28, 0],
    [0.35, 0.07],
    [0.39, 0.24],
    [0.41, 0.32],
  ],
  toProfilePoint
);

/** A pair token ⟨x, y⟩: two beads (teal = member, coral = the set it belongs to) on a gold rod. */
function makePairToken(materials: ObjectionMaterials) {
  const { gold, teal, coral } = materials;
  const group = new THREE.Group();
  const beadGeometry = new THREE.SphereGeometry(0.045, 16, 12);
  const rod = placeObject(new THREE.CylinderGeometry(0.01, 0.01, 0.1, 8), gold, 0, 0, 0);
  rod.rotation.z = Math.PI / 2;
  group.add(placeObject(beadGeometry, teal, -0.065, 0, 0), rod, placeObject(beadGeometry, coral, 0.065, 0, 0));
  return group;
}

/**
 * A rattan bakul holding pair tokens and, inside, a smaller copy of itself: a collection of every
 * ⟨x, y⟩ with x ∈ y would have to hold pairs that mention the collection itself.
 */
function makeBasket(materials: ObjectionMaterials, depth: number): THREE.Group {
  const { rattan, gold } = materials;
  const group = new THREE.Group();
  group.add(
    placeObject(new THREE.LatheGeometry(PROFILE, 40), rattan, 0, 0, 0),
    placeObject(new THREE.TorusGeometry(0.41, 0.018, 10, 48), gold, 0, 0.32, 0)
  );
  group.children[1].rotation.x = Math.PI / 2;
  const tokens = depth === 0 ? 3 : 1;
  const createToken = (index: number) => {
    const token = makePairToken(materials);
    const angle = (index / tokens) * Math.PI * 2 + 0.6;
    token.position.set(Math.cos(angle) * 0.22, 0.06, Math.sin(angle) * 0.22);
    token.rotation.y = -angle;
    return token;
  };
  group.add(...times(tokens, createToken));
  if (depth < 2) {
    const inner = makeBasket(materials, depth + 1);
    inner.scale.setScalar(0.42);
    inner.position.y = 0.012;
    group.add(inner);
    const spin = inner.children[0];
    spin.onBeforeRender = () => {
      inner.rotation.y = performance.now() * 0.0004 * (depth + 1);
    };
  }
  return group;
}

/** Part 3: the self-swallowing basket on a low clay stand. */
export function makeSelfBasket(materials: ObjectionMaterials) {
  const group = new THREE.Group();
  group.add(placeObject(new THREE.CylinderGeometry(0.3, 0.34, 0.08, 28), materials.clay, 0, 0.04, 0));
  const basket = makeBasket(materials, 0);
  basket.position.y = 0.08;
  group.add(basket);
  return group;
}
