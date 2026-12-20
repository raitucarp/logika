import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";

const ROOF = "#6b3f26";

const NET = "#3f4d45";

const createLeg = ([screenX, size]: number[]) => {
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 5), makeRisoMaterial({ color: "#5a3a22" }));
  leg.position.set(screenX * 0.45, 0.25, size * 0.32);
  return leg;
};

export function stiltHouse(palette: GamePalette) {
  const group = new THREE.Group();
  const legs = map(
    [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ],
    createLeg
  );
  const walls = makeBlock(1.1, 0.55, 0.8, { color: palette.paperDeep, halftone: 0.3 }, 0.03);
  walls.position.y = 0.62;
  const roof = shadowed(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.62, 1.4, 4, 1).rotateZ(Math.PI / 2).rotateX(Math.PI / 4),
      makeRisoMaterial({ color: ROOF, halftone: 0.45 })
    )
  );
  roof.scale.set(1, 0.8, 1);
  roof.position.y = 1.42;
  return addAll(group, ...legs, walls, roof);
}

export function fishCage(palette: GamePalette) {
  const group = new THREE.Group();
  const frame = makeBlock(1.1, 0.1, 1.1, { color: "#c9b16e", halftone: 0.35 }, 0.04);
  const net = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.06, 0.85), makeRisoMaterial({ color: NET, halftone: 0.6 }));
  net.position.y = 0.08;
  const buoy = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 8, 6),
    makeRisoMaterial({ color: palette.soga, halftone: 0.2 })
  );
  buoy.position.set(0.55, 0.12, 0.55);
  return addAll(group, frame, net, buoy);
}
