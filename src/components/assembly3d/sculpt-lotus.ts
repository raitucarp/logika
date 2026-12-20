import * as THREE from "three";
import { range, times } from "lodash-es";
import { normalizePetalTextureCoordinates, normalizePlanarXZUVersus } from "./texture-helpers";
import type { SurfaceTextureSet } from "./types";

interface CreatePivotInput {
  geometry: THREE.ExtrudeGeometry;
  rotationX: number;
  y: number;
  z: number;
  offset: number;
}

export function createScallopedPadGeometry(radius: number, lobes = 12, thickness = 0.08) {
  const steps = 120;
  const toLobedOutlinePoint = (step: number) => {
    const angle = (step / steps) * Math.PI * 2;
    const lobedRadius = radius * (1 + 0.068 * Math.sin(angle * lobes));
    return new THREE.Vector2(Math.cos(angle) * lobedRadius, Math.sin(angle) * lobedRadius);
  };
  const outline = range(steps + 1).map(toLobedOutlinePoint);
  const shape = new THREE.Shape(outline);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.032,
    bevelSegments: 4,
  });
  geometry.rotateX(-Math.PI / 2);
  normalizePlanarXZUVersus(geometry);
  return geometry;
}

export function createSculptedPetalGeometry(length = 1.0, width = 0.44) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(width * 0.9, length * 0.28, width * 0.75, length * 0.78, 0, length);
  shape.bezierCurveTo(-width * 0.75, length * 0.78, -width * 0.9, length * 0.28, 0, 0);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.038,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: 3,
    curveSegments: 20,
  });
  const position = geometry.attributes.position;
  const curvePetalVertex = (index: number) => {
    const x = position.getX(index);
    const y = position.getY(index);
    const z = position.getZ(index);
    const progress = Math.max(0, Math.min(1, y / length));
    const cup = x * x * 0.48;
    const arch = Math.sin(progress * Math.PI) * 0.24 - progress * progress * 0.14;
    position.setZ(index, z + cup + arch);
  };
  times(position.count, curvePetalVertex);
  geometry.computeVertexNormals();
  normalizePetalTextureCoordinates(geometry);
  return geometry;
}

export function createBloomingLotus(scale = 1, isGolden = false, petalSurface: SurfaceTextureSet) {
  const { map, bumpMap, roughnessMap } = petalSurface;
  const group = new THREE.Group();
  const petalMaterial = new THREE.MeshPhysicalMaterial({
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

  const outerGeometry = createSculptedPetalGeometry(1.08 * scale, 0.44 * scale);
  const innerGeometry = createSculptedPetalGeometry(0.84 * scale, 0.36 * scale);

  const rings = [
    { geometry: outerGeometry, rotationX: 0.88, y: 0.04, z: 0.24, offset: 0 },
    { geometry: innerGeometry, rotationX: 0.42, y: 0.08, z: 0.15, offset: 0.5 },
  ];
  const createPivot = ({ geometry, rotationX, y, z, offset }: CreatePivotInput) => {
    const createPetalPivot = (index: number) => {
      const pivot = new THREE.Group();
      pivot.rotation.y = ((index + offset) / 8) * Math.PI * 2;
      const petal = new THREE.Mesh(geometry, petalMaterial);
      petal.rotation.x = rotationX;
      petal.position.set(0, y * scale, z * scale);
      petal.castShadow = true;
      petal.receiveShadow = true;
      return pivot.add(petal);
    };
    return times(8, createPetalPivot);
  };
  const pivots = rings.flatMap(createPivot);
  group.add(...pivots);

  const podPoints = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.16 * scale, 0.06 * scale),
    new THREE.Vector2(0.32 * scale, 0.32 * scale),
    new THREE.Vector2(0.36 * scale, 0.44 * scale),
    new THREE.Vector2(0.28 * scale, 0.48 * scale),
    new THREE.Vector2(0.0, 0.44 * scale),
  ];
  const pod = new THREE.Mesh(
    new THREE.LatheGeometry(podPoints, 32),
    new THREE.MeshStandardMaterial({ color: 0xe2b144, roughness: 0.25, metalness: 0.78 })
  );
  pod.castShadow = true;
  group.add(pod);

  const seedMaterial = new THREE.MeshStandardMaterial({ color: 0x6b4710, roughness: 0.3, metalness: 0.35 });
  const createSeed = (index: number) => {
    const angle = (index / 7) * Math.PI * 2;
    const ringRadius = index === 0 ? 0 : 0.16 * scale;
    const seed = new THREE.Mesh(new THREE.SphereGeometry(0.045 * scale, 14, 14), seedMaterial);
    seed.position.set(Math.cos(angle) * ringRadius, 0.46 * scale, Math.sin(angle) * ringRadius);
    return seed;
  };
  const seeds = times(7, createSeed);
  group.add(...seeds);

  return group;
}
