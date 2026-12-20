import * as THREE from "three";
import { constant, forEach, times } from "lodash-es";
import { match } from "ts-pattern";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { makeLabelSprite } from "./three-label";
import { addAll } from "@/lib/three-add";
import { addEchoes } from "./russell-vortex-scene-helpers";

export type VortexMode = "idle" | "in" | "out" | "flip";

export interface VortexRig {
  readonly orb: THREE.Mesh;
  readonly ringMaterial: THREE.MeshStandardMaterial;
  readonly swirl: THREE.Group;
}

const INSIDE = new THREE.Vector3(0, 0, 0);
const OUTSIDE = new THREE.Vector3(2.05, -0.35, 0.45);
const UNDECIDED = new THREE.Vector3(0, 1.42, 0.1);
const TEAL = new THREE.Color(0x1f8f8a);
const CORAL = new THREE.Color(0xd9543a);
const GOLD = new THREE.Color(0xb98a2c);

function addMirrors(root: THREE.Group) {
  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xd6e2ee,
    metalness: 0.92,
    roughness: 0.04,
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide,
  });
  const frameMaterial = new THREE.LineBasicMaterial({ color: 0xe6be5c });
  const panelGeometry = new THREE.BoxGeometry(0.04, 3.1, 2.5);
  const addMirror = (side: number) => {
    const glass = new THREE.Mesh(panelGeometry, glassMaterial);
    glass.position.set(side * 3.0, 0, 0);
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(panelGeometry), frameMaterial);
    frame.position.copy(glass.position);
    root.add(glass, frame);
  };
  forEach([-1, 1], addMirror);
}

function buildSwirl() {
  const swirl = new THREE.Group();
  swirl.position.set(0, 0, -1.45);
  const tileGeometry = new THREE.PlaneGeometry(0.13, 0.13);
  const materials = [
    new THREE.MeshStandardMaterial({ color: 0x49b6c6, metalness: 0.85, roughness: 0.18, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ color: 0xf06449, metalness: 0.85, roughness: 0.18, side: THREE.DoubleSide }),
  ];
  const createTile = (index: number) => {
    const arm = index % 2;
    const armStep = Math.floor(index / 2);
    const angle = armStep * 0.34 + arm * Math.PI;
    const radius = 0.3 + armStep * 0.05;
    const tile = new THREE.Mesh(tileGeometry, materials[arm]);
    tile.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, -armStep * 0.012);
    tile.rotation.z = angle;
    tile.scale.setScalar(0.6 + armStep * 0.03);
    return tile;
  };
  addAll(swirl, ...times(96, createTile));
  return swirl;
}

/** Builds the mirror-vortex stage; returns the moving rig plus a cleanup. */
export function buildVortexScene(scene: THREE.Scene, root: THREE.Group, renderer: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environmentTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = environmentTex;
  scene.add(new THREE.AmbientLight(0xffffff, 0.45));
  const key = new THREE.DirectionalLight(0xfff1dc, 1.4);
  key.position.set(3, 5, 6);
  scene.add(key);

  const ringGeometry = new THREE.TorusGeometry(1.05, 0.075, 20, 72);
  const ringMaterial = new THREE.MeshStandardMaterial({
    color: 0xe6be5c,
    emissive: GOLD,
    emissiveIntensity: 0.45,
    metalness: 0.8,
    roughness: 0.2,
  });
  root.add(new THREE.Mesh(ringGeometry, ringMaterial));
  addMirrors(root);
  addEchoes(root, ringGeometry);
  const swirl = buildSwirl();
  root.add(swirl);

  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 32, 24),
    new THREE.MeshPhysicalMaterial({
      color: 0xfff3d6,
      emissive: 0xf0b443,
      emissiveIntensity: 0.55,
      roughness: 0.15,
      clearcoat: 1,
    })
  );
  const label = makeLabelSprite("R", "#1e293b", "#ffe9b0");
  label.position.set(0, 0.55, 0);
  label.scale.set(0.9, 0.45, 1);
  orb.add(label);
  orb.position.copy(UNDECIDED);
  root.add(orb);

  const rig: VortexRig = { orb, ringMaterial, swirl };
  const dispose = () => {
    environmentTex.dispose();
    pmrem.dispose();
  };
  return { rig, dispose };
}

/** Per-frame motion: the orb seeks its side of the ring; in "flip" it never settles. */
export function stepVortex(rig: VortexRig, mode: VortexMode, elapsed: number) {
  const isFlippedInside = Math.sin(elapsed * 3.1) > 0;
  const whenFlippingSide = () => (isFlippedInside ? INSIDE : OUTSIDE);
  const target = match(mode)
    .with("in", constant(INSIDE))
    .with("out", constant(OUTSIDE))
    .with("idle", constant(UNDECIDED))
    .with("flip", whenFlippingSide)
    .exhaustive();
  const whenFlippingColor = () => (isFlippedInside ? TEAL : CORAL);
  const tint = match(mode)
    .with("in", constant(TEAL))
    .with("out", constant(CORAL))
    .with("idle", constant(GOLD))
    .with("flip", whenFlippingColor)
    .exhaustive();
  const bob = Math.sin(elapsed * 2.2) * 0.05;
  rig.orb.position.lerp(new THREE.Vector3(target.x, target.y + bob, target.z), mode === "flip" ? 0.2 : 0.09);
  rig.ringMaterial.emissive.lerp(tint, 0.12);
  rig.swirl.rotation.z -= mode === "flip" ? 0.045 : 0.005;
}
