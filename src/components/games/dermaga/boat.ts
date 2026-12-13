import * as THREE from "three";
import { times } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTextSprite, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { BOAT } from "./layout";

/** The boat's label in landscape: size and place on the boat. */
export const BOAT_SIGN = { size: 0.26, at: new THREE.Vector3(0.2, 1.05, 1.25) };

function hullGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, -1.45);
  shape.quadraticCurveTo(0.62, -0.95, 0.56, 0);
  shape.quadraticCurveTo(0.62, 0.95, 0, 1.45);
  shape.quadraticCurveTo(-0.62, 0.95, -0.56, 0);
  shape.quadraticCurveTo(-0.62, -0.95, 0, -1.45);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.5, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function sailGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(0, 1.5);
  shape.lineTo(1.1, 0.1);
  shape.lineTo(0, 0);
  return new THREE.ShapeGeometry(shape);
}

/** Small spice boat moored at the start of the belt; clicking it takes a crate back. */
export function buildBoat(palette: GamePalette, label: string) {
  const group = pickable(new THREE.Group(), { role: "boat" });
  const hull = shadowed(new THREE.Mesh(hullGeometry(), makeRisoMaterial({ color: palette.nila, halftone: 0.35 })));
  const stripe = makeBlock(1.02, 0.08, 2.2, { color: palette.gold, halftone: 0.2 }, 0.04);
  stripe.position.y = 0.42;
  const cabin = makeBlock(0.62, 0.38, 0.7, { color: palette.paper, halftone: 0.25 }, 0.06);
  cabin.position.set(0, 0.5, -0.7);
  const mast = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.0, 8), makeRisoMaterial({ color: "#6b4a32" })));
  mast.position.set(0, 1.45, 0.25);
  const sailMat = makeRisoMaterial({ color: "#efe2c4", halftone: 0.3 });
  sailMat.side = THREE.DoubleSide;
  const sail = shadowed(new THREE.Mesh(sailGeometry(), sailMat));
  sail.position.set(0, 0.75, 0.3);
  sail.rotation.y = -Math.PI / 2;
  const flagMat = makeRisoMaterial({ color: palette.soga, halftone: 0.2 });
  flagMat.side = THREE.DoubleSide;
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.24), flagMat);
  flag.geometry.translate(0.21, 0, 0);
  flag.position.set(0, 2.35, 0.25);
  // Its own click target too, since the portrait layout hangs it below the belt.
  const sign = pickable(makeTextSprite(label, { size: BOAT_SIGN.size, background: palette.paper, border: palette.nila, color: palette.ink }), {
    role: "boat",
  });
  sign.material.depthTest = false;
  sign.position.copy(BOAT_SIGN.at);
  group.add(hull, stripe, cabin, mast, sail, flag, sign);
  group.position.set(BOAT.x, BOAT.y, BOAT.z);
  const update = (elapsed: number) => {
    group.position.y = BOAT.y + Math.sin(elapsed * 1.4) * 0.05;
    group.rotation.z = Math.sin(elapsed * 1.1) * 0.035;
    group.rotation.x = Math.sin(elapsed * 0.8 + 1) * 0.02;
    flag.rotation.y = Math.sin(elapsed * 5) * 0.35;
  };
  return { group, update, sign };
}

/** Two gulls circling over the water, flapping now and then. */
export function buildGulls(palette: GamePalette) {
  const group = new THREE.Group();
  const wingGeo = new THREE.BoxGeometry(0.42, 0.03, 0.14);
  wingGeo.translate(0.21, 0, 0);
  const mat = makeRisoMaterial({ color: palette.paper, halftone: 0.15 });
  const gulls = times(2, (i) => {
    const bird = new THREE.Group();
    const wings = [1, -1].map((side) => {
      const wing = new THREE.Mesh(wingGeo, mat);
      wing.scale.x = side;
      bird.add(wing);
      return wing;
    });
    group.add(bird);
    return { bird, wings, phase: i * Math.PI, radius: 2.6 + i * 1.2 };
  });
  const update = (elapsed: number) =>
    gulls.forEach(({ bird, wings, phase, radius }) => {
      const a = elapsed * 0.35 + phase;
      bird.position.set(1.5 + Math.cos(a) * radius, 3.4 + Math.sin(a * 2) * 0.2, 6 + Math.sin(a) * radius * 0.6);
      bird.rotation.y = -a;
      const flap = Math.sin(elapsed * 7 + phase) * 0.5;
      wings.forEach((wing, k) => (wing.rotation.z = k === 0 ? flap : -flap));
    });
  return { group, update };
}
