import * as THREE from "three";
import { times } from "lodash-es";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { disposeSceneResources } from "@/components/three/dispose-three";
import { collectRegisteredParts, createPartRegistrar } from "./part-registry";
import { addShadowFloor, addStudioLights } from "./studio-lights";
import type { BurstEffect, SharedSurfacePack, StageSize } from "./types";

const STAGE_HEIGHT = 420;
const MIN_STAGE_WIDTH = 280;
const FALLBACK_STAGE_WIDTH = 740;
const BURST_PARTICLES = 36;

function createCamera({ width, height }: StageSize) {
  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
  camera.position.set(5.2, 4.4, 5.8);
  camera.lookAt(0, 0.25, 0);
  return camera;
}

function createRenderer({ width, height }: StageSize) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  const { shadowMap, domElement: canvasElement } = renderer;
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  shadowMap.enabled = true;
  // three.js swaps the removed soft kind for this one at the first shadow pass, after the shaders were prepared.
  shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  canvasElement.style.cssText = `width:100%;height:${STAGE_HEIGHT}px;display:block;touch-action:none;`;
  return renderer;
}

/** Soft room reflections; returns what must be freed with the stage. */
function addRoomReflections(scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const { texture: environmentTexture } = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environmentTexture;
  scene.environmentIntensity = 0.48;
  return { pmremGenerator, environmentTexture };
}

function createControls(camera: THREE.PerspectiveCamera, { domElement: canvasElement }: THREE.WebGLRenderer) {
  const controls = new OrbitControls(camera, canvasElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 4.4;
  controls.maxDistance = 12.5;
  controls.maxPolarAngle = Math.PI / 2.1;
  controls.target.set(0, 0.25, 0);
  return controls;
}

const createVelocity = () => new THREE.Vector3();

/** The gold sparks thrown when a part snaps into its socket. */
function createBurst(): BurstEffect & { readonly sparks: THREE.Points } {
  const particleCount = BURST_PARTICLES;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const velocities = times(particleCount, createVelocity);
  const material = new THREE.PointsMaterial({ color: 0xffd56b, size: 0.13, transparent: true, opacity: 0 });
  const sparks = new THREE.Points(geometry, material);
  return { geometry, material, velocities, particleCount, sparks };
}

export function createStudioScene(mountElement: HTMLDivElement, checkedRef: React.RefObject<readonly number[]>) {
  const getSize = (): StageSize => {
    const width = Math.max(MIN_STAGE_WIDTH, mountElement.clientWidth || FALLBACK_STAGE_WIDTH);
    return { width, height: STAGE_HEIGHT };
  };
  const initialSize = getSize();

  const scene = new THREE.Scene();
  const camera = createCamera(initialSize);
  const renderer = createRenderer(initialSize);
  mountElement.replaceChildren(renderer.domElement);

  const { pmremGenerator, environmentTexture } = addRoomReflections(scene, renderer);
  addStudioLights(scene);
  addShadowFloor(scene);
  const controls = createControls(camera, renderer);

  const root = new THREE.Group();
  const burst = createBurst();
  root.add(burst.sparks);
  scene.add(root);
  const registerPart = createPartRegistrar(root, checkedRef);
  const collectParts = () => collectRegisteredParts(root);

  const dispose = (surface: SharedSurfacePack) => {
    controls.dispose();
    disposeSceneResources(scene, surface);
    environmentTexture.dispose();
    pmremGenerator.dispose();
    renderer.dispose();
  };
  const stage = { scene, camera, renderer, controls, root, burst };
  return { ...stage, collectParts, registerPart, getSize, dispose };
}
