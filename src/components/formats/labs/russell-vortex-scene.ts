import * as THREE from "three";
import { flatMap, forEach, times } from "lodash-es";
import { match } from "ts-pattern";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { makeLabelSprite } from "./three-label";
import { addAll } from "@/lib/three-add";

export type VortexMode = "idle" | "in" | "out" | "flip";

export interface VortexRig {
  readonly orb: THREE.Mesh;
  readonly ringMat: THREE.MeshStandardMaterial;
  readonly swirl: THREE.Group;
}

const INSIDE = new THREE.Vector3(0, 0, 0);
const OUTSIDE = new THREE.Vector3(2.05, -0.35, 0.45);
const UNDECIDED = new THREE.Vector3(0, 1.42, 0.1);
const TEAL = new THREE.Color(0x1f8f8a);
const CORAL = new THREE.Color(0xd9543a);
const GOLD = new THREE.Color(0xb98a2c);

function addMirrors(root: THREE.Group) {
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd6e2ee, metalness: 0.92, roughness: 0.04, transparent: true, opacity: 0.32, side: THREE.DoubleSide,
  });
  const frameMat = new THREE.LineBasicMaterial({ color: 0xe6be5c });
  const panelGeo = new THREE.BoxGeometry(0.04, 3.1, 2.5);
  forEach([-1, 1], (side) => {
    const glass = new THREE.Mesh(panelGeo, glassMat);
    glass.position.set(side * 3.0, 0, 0);
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(panelGeo), frameMat);
    frame.position.copy(glass.position);
    root.add(glass, frame);
  });
}

function addEchoes(root: THREE.Group, ringGeo: THREE.TorusGeometry) {
  const echoes = flatMap([-1, 1], (side) =>
    times(6, (i) => {
      const mesh = new THREE.Mesh(
        ringGeo,
        new THREE.MeshStandardMaterial({
          color: 0xe6be5c, emissive: 0x6b4a10, metalness: 0.7, roughness: 0.25,
          transparent: true, opacity: 0.62 * Math.pow(0.7, i),
        })
      );
      mesh.position.set(side * (3.45 + i * 0.4 - i * i * 0.025), 0, -i * 0.05);
      mesh.rotation.y = side * 0.9;
      mesh.scale.setScalar(0.78 * Math.pow(0.8, i));
      return mesh;
    })
  );
  addAll(root, ...echoes);
}

function buildSwirl() {
  const swirl = new THREE.Group();
  swirl.position.set(0, 0, -1.45);
  const tileGeo = new THREE.PlaneGeometry(0.13, 0.13);
  const mats = [
    new THREE.MeshStandardMaterial({ color: 0x49b6c6, metalness: 0.85, roughness: 0.18, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ color: 0xf06449, metalness: 0.85, roughness: 0.18, side: THREE.DoubleSide }),
  ];
  addAll(swirl, 
    ...times(96, (i) => {
      const arm = i % 2;
      const k = Math.floor(i / 2);
      const angle = k * 0.34 + arm * Math.PI;
      const radius = 0.3 + k * 0.05;
      const tile = new THREE.Mesh(tileGeo, mats[arm]);
      tile.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, -k * 0.012);
      tile.rotation.z = angle;
      tile.scale.setScalar(0.6 + k * 0.03);
      return tile;
    })
  );
  return swirl;
}

/** Builds the mirror-vortex stage; returns the moving rig plus a cleanup. */
export function buildVortexScene(scene: THREE.Scene, root: THREE.Group, renderer: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.add(new THREE.AmbientLight(0xffffff, 0.45));
  const key = new THREE.DirectionalLight(0xfff1dc, 1.4);
  key.position.set(3, 5, 6);
  scene.add(key);

  const ringGeo = new THREE.TorusGeometry(1.05, 0.075, 20, 72);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xe6be5c, emissive: GOLD, emissiveIntensity: 0.45, metalness: 0.8, roughness: 0.2,
  });
  root.add(new THREE.Mesh(ringGeo, ringMat));
  addMirrors(root);
  addEchoes(root, ringGeo);
  const swirl = buildSwirl();
  root.add(swirl);

  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 32, 24),
    new THREE.MeshPhysicalMaterial({ color: 0xfff3d6, emissive: 0xf0b443, emissiveIntensity: 0.55, roughness: 0.15, clearcoat: 1 })
  );
  const label = makeLabelSprite("R", "#1e293b", "#ffe9b0");
  label.position.set(0, 0.55, 0);
  label.scale.set(0.9, 0.45, 1);
  orb.add(label);
  orb.position.copy(UNDECIDED);
  root.add(orb);

  const rig: VortexRig = { orb, ringMat, swirl };
  const dispose = () => {
    envTex.dispose();
    pmrem.dispose();
  };
  return { rig, dispose };
}

/** Per-frame motion: the orb seeks its side of the ring; in "flip" it never settles. */
export function stepVortex(rig: VortexRig, mode: VortexMode, elapsed: number) {
  const isFlippedInside = Math.sin(elapsed * 3.1) > 0;
  const target = match(mode)
    .with("in", () => INSIDE)
    .with("out", () => OUTSIDE)
    .with("idle", () => UNDECIDED)
    .with("flip", () => (isFlippedInside ? INSIDE : OUTSIDE))
    .exhaustive();
  const tint = match(mode)
    .with("in", () => TEAL)
    .with("out", () => CORAL)
    .with("idle", () => GOLD)
    .with("flip", () => (isFlippedInside ? TEAL : CORAL))
    .exhaustive();
  const bob = Math.sin(elapsed * 2.2) * 0.05;
  rig.orb.position.lerp(new THREE.Vector3(target.x, target.y + bob, target.z), mode === "flip" ? 0.2 : 0.09);
  rig.ringMat.emissive.lerp(tint, 0.12);
  rig.swirl.rotation.z -= mode === "flip" ? 0.045 : 0.005;
}
