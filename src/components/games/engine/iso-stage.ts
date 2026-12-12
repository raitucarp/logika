import * as THREE from "three";
import { disposeSceneResources } from "@/components/three/dispose-three";
import paletteJson from "@/data/games/palette.json";
import { tickFx } from "./shaders/fx-materials";
import { createPicker } from "./picking";
import type { FrameCallback, GamePalette, IsoStage, TileCoord } from "./types";

/** True isometric view direction: equal angles to all three axes. */
const ISO_DIRECTION = new THREE.Vector3(1, 1, 1).normalize();
const CAMERA_DISTANCE = 60;
const MAX_DT = 0.05;

function addLights(scene: THREE.Scene, palette: GamePalette) {
  scene.add(new THREE.HemisphereLight(palette.paper, palette.clay, 1.15));
  const sun = new THREE.DirectionalLight("#fff1d6", 2.1);
  sun.position.set(-9, 18, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 });
  scene.add(sun);
  const rim = new THREE.DirectionalLight(palette.nila, 0.55);
  rim.position.set(12, 6, -10);
  scene.add(rim);
}

/**
 * Creates the shared isometric stage inside `container`: an orthographic
 * camera at the true isometric angle, warm key light with soft shadows, a
 * cool rim light, a frame loop, resize handling, and picking helpers.
 */
export function createIsoStage(container: HTMLElement): IsoStage {
  const palette = paletteJson as GamePalette;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(palette.paper);
  const camera = new THREE.OrthographicCamera(-10, 10, 6, -6, 0.1, 200);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%;touch-action:none;";
  container.appendChild(renderer.domElement);
  addLights(scene, palette);

  const root = new THREE.Group();
  scene.add(root);
  const view = { center: { x: 0, z: 0 } as TileCoord, halfHeight: 7 };

  const fitCamera = () => {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    renderer.setSize(w, h, false);
    const aspect = w / h;
    // Narrow (portrait) screens: keep the board width visible instead of its height.
    const half = aspect < 1.1 ? (view.halfHeight * 1.25) / aspect : view.halfHeight;
    Object.assign(camera, { left: -half * aspect, right: half * aspect, top: half, bottom: -half });
    const target = new THREE.Vector3(view.center.x, 0, view.center.z);
    camera.position.copy(target).addScaledVector(ISO_DIRECTION, CAMERA_DISTANCE);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
  };
  fitCamera();
  const resizeObserver = new ResizeObserver(fitCamera);
  resizeObserver.observe(container);

  const subscribers = new Set<FrameCallback>();
  const clock = new THREE.Clock();
  const state = { raf: 0, elapsed: 0 };
  const loop = () => {
    state.raf = requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), MAX_DT);
    state.elapsed += dt;
    tickFx(dt);
    subscribers.forEach((cb) => cb(dt, state.elapsed));
    renderer.render(scene, camera);
  };
  loop();

  const picker = createPicker(camera, renderer.domElement, root);
  const clearRoot = () => {
    const holder = new THREE.Scene();
    [...root.children].forEach((child) => holder.add(child));
    disposeSceneResources(holder);
  };

  return {
    scene,
    camera,
    renderer,
    root,
    canvas: renderer.domElement,
    palette,
    onFrame: (cb) => {
      subscribers.add(cb);
      return () => subscribers.delete(cb);
    },
    setView: (center, halfHeight) => {
      Object.assign(view, { center, halfHeight });
      fitCamera();
    },
    ...picker,
    clearRoot,
    dispose: () => {
      cancelAnimationFrame(state.raf);
      resizeObserver.disconnect();
      subscribers.clear();
      clearRoot();
      disposeSceneResources(scene);
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
