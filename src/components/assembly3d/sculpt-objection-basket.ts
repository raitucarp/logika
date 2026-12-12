import * as THREE from "three";
import { map, times } from "lodash-es";
import { placeObj, type ObjectionMats } from "./sculpt-objection-mats";

const PROFILE = map(
  [
    [0.001, 0],
    [0.28, 0],
    [0.35, 0.07],
    [0.39, 0.24],
    [0.41, 0.32],
  ],
  ([r, y]) => new THREE.Vector2(r, y)
);

/** A pair token ⟨x, y⟩: two beads (teal = member, coral = the set it belongs to) on a gold rod. */
function makePairToken(mats: ObjectionMats) {
  const g = new THREE.Group();
  const beadGeo = new THREE.SphereGeometry(0.045, 16, 12);
  const rod = placeObj(new THREE.CylinderGeometry(0.01, 0.01, 0.1, 8), mats.gold, 0, 0, 0);
  rod.rotation.z = Math.PI / 2;
  g.add(placeObj(beadGeo, mats.teal, -0.065, 0, 0), rod, placeObj(beadGeo, mats.coral, 0.065, 0, 0));
  return g;
}

/**
 * A rattan bakul holding pair tokens and, inside, a smaller copy of itself: a collection of every
 * ⟨x, y⟩ with x ∈ y would have to hold pairs that mention the collection itself.
 */
function makeBasket(mats: ObjectionMats, depth: number): THREE.Group {
  const g = new THREE.Group();
  g.add(
    placeObj(new THREE.LatheGeometry(PROFILE, 40), mats.rattan, 0, 0, 0),
    placeObj(new THREE.TorusGeometry(0.41, 0.018, 10, 48), mats.gold, 0, 0.32, 0)
  );
  g.children[1].rotation.x = Math.PI / 2;
  const tokens = depth === 0 ? 3 : 1;
  g.add(
    ...times(tokens, (i) => {
      const token = makePairToken(mats);
      const a = (i / tokens) * Math.PI * 2 + 0.6;
      token.position.set(Math.cos(a) * 0.22, 0.06, Math.sin(a) * 0.22);
      token.rotation.y = -a;
      return token;
    })
  );
  if (depth < 2) {
    const inner = makeBasket(mats, depth + 1);
    inner.scale.setScalar(0.42);
    inner.position.y = 0.012;
    g.add(inner);
    const spin = inner.children[0];
    spin.onBeforeRender = () => {
      inner.rotation.y = performance.now() * 0.0004 * (depth + 1);
    };
  }
  return g;
}

/** Part 3: the self-swallowing basket on a low clay stand. */
export function makeSelfBasket(mats: ObjectionMats) {
  const g = new THREE.Group();
  g.add(placeObj(new THREE.CylinderGeometry(0.3, 0.34, 0.08, 28), mats.clay, 0, 0.04, 0));
  const basket = makeBasket(mats, 0);
  basket.position.y = 0.08;
  g.add(basket);
  return g;
}
