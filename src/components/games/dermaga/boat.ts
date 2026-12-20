import * as THREE from "three";
import { makeBlock, makeRisoMaterial, makeTextSprite, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { PLAN } from "./plan";

function hullGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, -1.45);
  shape.quadraticCurveTo(0.62, -0.95, 0.56, 0);
  shape.quadraticCurveTo(0.62, 0.95, 0, 1.45);
  shape.quadraticCurveTo(-0.62, 0.95, -0.56, 0);
  shape.quadraticCurveTo(-0.62, -0.95, 0, -1.45);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.5,
    bevelEnabled: true,
    bevelSize: 0.05,
    bevelThickness: 0.05,
    bevelSegments: 2,
  });
  geometry.rotateX(-Math.PI / 2);
  return geometry;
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
  const { nila, gold, paper, soga, ink } = palette;
  const group = pickable(new THREE.Group(), { role: "boat" });
  const hull = shadowed(new THREE.Mesh(hullGeometry(), makeRisoMaterial({ color: nila, halftone: 0.35 })));
  const stripe = makeBlock(1.02, 0.08, 2.2, { color: gold, halftone: 0.2 }, 0.04);
  stripe.position.y = 0.42;
  const cabin = makeBlock(0.62, 0.38, 0.7, { color: paper, halftone: 0.25 }, 0.06);
  cabin.position.set(0, 0.5, -0.7);
  const mast = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.0, 8), makeRisoMaterial({ color: "#6b4a32" }))
  );
  mast.position.set(0, 1.45, 0.25);
  const sailMaterial = makeRisoMaterial({ color: "#efe2c4", halftone: 0.3 });
  sailMaterial.side = THREE.DoubleSide;
  const sail = shadowed(new THREE.Mesh(sailGeometry(), sailMaterial));
  sail.position.set(0, 0.75, 0.3);
  sail.rotation.y = -Math.PI / 2;
  const flagMaterial = makeRisoMaterial({ color: soga, halftone: 0.2 });
  flagMaterial.side = THREE.DoubleSide;
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.24), flagMaterial);
  flag.geometry.translate(0.21, 0, 0);
  flag.position.set(0, 2.35, 0.25);
  // The label hangs below the belt (see `arrange.ts`) and answers clicks for the boat.
  const sign = pickable(makeTextSprite(label, { size: PLAN.size.boat, background: paper, border: nila, color: ink }), {
    role: "boat",
  });
  sign.material.depthTest = false;
  group.add(hull, stripe, cabin, mast, sail, flag);
  const update = (elapsed: number) => {
    group.position.y = PLAN.boat.y + Math.sin(elapsed * 1.4) * 0.05;
    group.rotation.z = Math.sin(elapsed * 1.1) * 0.035;
    group.rotation.x = Math.sin(elapsed * 0.8 + 1) * 0.02;
    flag.rotation.y = Math.sin(elapsed * 5) * 0.35;
  };
  return { group, update, sign };
}
