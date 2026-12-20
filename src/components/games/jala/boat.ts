import * as THREE from "three";
import { forEach } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";

/**
 * A small jukung (outrigger canoe) with a fisherman. It glides at a steady
 * speed toward whatever crossing is being fished and bobs on the water.
 */

const SPEED = 5.5;

function hullGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.62, 0);
  shape.quadraticCurveTo(-0.3, 0.2, 0, 0.2);
  shape.quadraticCurveTo(0.3, 0.2, 0.62, 0);
  shape.quadraticCurveTo(0.3, -0.2, 0, -0.2);
  shape.quadraticCurveTo(-0.3, -0.2, -0.62, 0);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelSize: 0.04,
    bevelThickness: 0.04,
    bevelSegments: 2,
  });
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

export function buildBoat(palette: GamePalette, home: THREE.Vector3) {
  const { soga, paper, paperDeep, nila, gold } = palette;
  const group = new THREE.Group();
  const body = new THREE.Group();
  const hull = shadowed(new THREE.Mesh(hullGeometry(), makeRisoMaterial({ color: soga, halftone: 0.35 })));
  hull.position.y = -0.08;
  const stripe = makeBlock(1.0, 0.04, 0.3, { color: paper, halftone: 0.2 }, 0.02);
  stripe.position.y = 0.17;
  const wood = makeRisoMaterial({ color: "#7a5236", halftone: 0.3 });
  const floatMaterial = makeRisoMaterial({ color: paperDeep, halftone: 0.3 });
  const boomGeometry = new THREE.CylinderGeometry(0.02, 0.02, 1.2, 6);
  boomGeometry.rotateX(Math.PI / 2);
  const floatGeometry = new THREE.CapsuleGeometry(0.04, 0.7, 4, 8);
  floatGeometry.rotateZ(Math.PI / 2);
  const addBoom = (x: number) => {
    const boom = shadowed(new THREE.Mesh(boomGeometry, wood));
    boom.position.set(x, 0.2, 0);
    body.add(boom);
  };
  forEach([-0.25, 0.25], addBoom);
  const addOutrigger = (z: number) => {
    const outrigger = shadowed(new THREE.Mesh(floatGeometry, floatMaterial));
    outrigger.position.set(0, 0.0, z);
    body.add(outrigger);
  };
  forEach([-0.6, 0.6], addOutrigger);
  const fisher = makeFigure(nila, gold);
  fisher.scale.setScalar(0.55);
  fisher.position.set(-0.2, 0.12, 0);
  body.add(hull, stripe, fisher);
  group.add(body);
  group.position.copy(home);

  const target = home.clone();
  /** Sail toward a point; resolves the travel time in seconds. */
  const sailTo = (point: THREE.Vector3) => {
    target.set(point.x, 0, point.z);
    return group.position.distanceTo(target) / SPEED;
  };
  const tick = (deltaSeconds: number, elapsed: number) => {
    const to = target.clone().sub(group.position).setY(0);
    const distance = to.length();
    if (distance > 0.01) {
      group.position.addScaledVector(to.normalize(), Math.min(distance, SPEED * deltaSeconds));
      group.rotation.y = Math.atan2(-to.z, to.x);
    }
    body.position.y = Math.sin(elapsed * 1.6) * 0.03;
    body.rotation.x = Math.sin(elapsed * 1.2) * 0.04;
  };
  return { group, sailTo, tick, fisher };
}
