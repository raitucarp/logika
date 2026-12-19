import * as THREE from "three";
import { range, times } from "lodash-es";
import { normalizePetalUVs, normalizePlanarXZUVs } from "./uv-helpers";
import type { PBRTextureSet } from "./types";

export function createScallopedPadGeometry(radius: number, lobes = 12, thickness = 0.08) {
  const steps = 120;
  const outline = range(steps + 1).map((i) => {
    const angle = (i / steps) * Math.PI * 2;
    const r = radius * (1 + 0.068 * Math.sin(angle * lobes));
    return new THREE.Vector2(Math.cos(angle) * r, Math.sin(angle) * r);
  });
  const shape = new THREE.Shape(outline);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.032,
    bevelSegments: 4,
  });
  geo.rotateX(-Math.PI / 2);
  normalizePlanarXZUVs(geo);
  return geo;
}

export function createSculptedPetalGeometry(length = 1.0, width = 0.44) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(width * 0.9, length * 0.28, width * 0.75, length * 0.78, 0, length);
  shape.bezierCurveTo(-width * 0.75, length * 0.78, -width * 0.9, length * 0.28, 0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.038,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: 3,
    curveSegments: 20,
  });
  const pos = geo.attributes.position;
  times(pos.count, (i) => {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = Math.max(0, Math.min(1, y / length));
    const cup = x * x * 0.48;
    const arch = Math.sin(t * Math.PI) * 0.24 - t * t * 0.14;
    pos.setZ(i, z + cup + arch);
  });
  geo.computeVertexNormals();
  normalizePetalUVs(geo);
  return geo;
}

export function createBloomingLotus(scale = 1, isGolden = false, petalPBR: PBRTextureSet) {
  const { map, bumpMap, roughnessMap } = petalPBR;
  const group = new THREE.Group();
  const petalMat = new THREE.MeshPhysicalMaterial({
    map,
    bumpMap,
    bumpScale: 0.03,
    roughnessMap,
    roughness: isGolden ? 0.24 : 0.44,
    metalness: isGolden ? 0.75 : 0.04,
    sheen: isGolden ? 0 : 0.5,
    sheenColor: new THREE.Color("#ffe5d4"),
    clearcoat: isGolden ? 0.4 : 0.18,
  });

  const outerGeo = createSculptedPetalGeometry(1.08 * scale, 0.44 * scale);
  const innerGeo = createSculptedPetalGeometry(0.84 * scale, 0.36 * scale);

  const rings = [
    { geo: outerGeo, rotX: 0.88, y: 0.04, z: 0.24, offset: 0 },
    { geo: innerGeo, rotX: 0.42, y: 0.08, z: 0.15, offset: 0.5 },
  ];
  const pivots = rings.flatMap(({ geo, rotX, y, z, offset }) =>
    times(8, (i) => {
      const pivot = new THREE.Group();
      pivot.rotation.y = ((i + offset) / 8) * Math.PI * 2;
      const petal = new THREE.Mesh(geo, petalMat);
      petal.rotation.x = rotX;
      petal.position.set(0, y * scale, z * scale);
      petal.castShadow = true;
      petal.receiveShadow = true;
      return pivot.add(petal);
    })
  );
  group.add(...pivots);

  const podPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.16 * scale, 0.06 * scale),
    new THREE.Vector2(0.32 * scale, 0.32 * scale),
    new THREE.Vector2(0.36 * scale, 0.44 * scale),
    new THREE.Vector2(0.28 * scale, 0.48 * scale),
    new THREE.Vector2(0.0, 0.44 * scale),
  ];
  const pod = new THREE.Mesh(
    new THREE.LatheGeometry(podPts, 32),
    new THREE.MeshStandardMaterial({ color: 0xe2b144, roughness: 0.25, metalness: 0.78 })
  );
  pod.castShadow = true;
  group.add(pod);

  const seedMat = new THREE.MeshStandardMaterial({ color: 0x6b4710, roughness: 0.3, metalness: 0.35 });
  const seeds = times(7, (i) => {
    const angle = (i / 7) * Math.PI * 2;
    const r = i === 0 ? 0 : 0.16 * scale;
    const seed = new THREE.Mesh(new THREE.SphereGeometry(0.045 * scale, 14, 14), seedMat);
    seed.position.set(Math.cos(angle) * r, 0.46 * scale, Math.sin(angle) * r);
    return seed;
  });
  group.add(...seeds);

  return group;
}
