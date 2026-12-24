import * as THREE from "three";
import type { GamePalette } from "./types";

const CANVAS_STYLE = "display:block;width:100%;height:100%;touch-action:none;";
const MAX_PIXEL_RATIO = 2;
const SUN_SHADOW_AREA = { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 } as const;

/** Warm key light with soft shadows, sky light from the paper colour, and a cool rim light. */
function addLights(scene: THREE.Scene, palette: GamePalette) {
  const { paper, clay, nila } = palette;
  const sky = new THREE.HemisphereLight(paper, clay, 1.15);
  const sun = new THREE.DirectionalLight("#fff1d6", 2.1);
  const { shadow } = sun;
  sun.position.set(-9, 18, 7);
  sun.castShadow = true;
  shadow.mapSize.set(2048, 2048);
  shadow.bias = -0.0006;
  shadow.normalBias = 0.02;
  Object.assign(shadow.camera, SUN_SHADOW_AREA);
  const rim = new THREE.DirectionalLight(nila, 0.55);
  rim.position.set(12, 6, -10);
  scene.add(sky, sun, rim);
}

/** The lit, empty scene every game is played in. */
export function createStageScene(palette: GamePalette) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(palette.paper);
  addLights(scene, palette);
  return scene;
}

export function createStageRenderer(container: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  const { domElement: canvas, shadowMap } = renderer;
  const pixelRatio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
  renderer.setPixelRatio(pixelRatio);
  shadowMap.enabled = true;
  // three.js swaps the removed soft kind for this one at the first shadow pass, after the shaders were prepared.
  shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  canvas.style.cssText = CANVAS_STYLE;
  container.appendChild(canvas);
  return renderer;
}
