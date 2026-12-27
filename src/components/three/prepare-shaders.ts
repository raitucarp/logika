import * as THREE from "three";
import { castArray, compact, every, filter, flatMap, forEach, map, some, uniqBy } from "lodash-es";
import { flattenTree } from "@/components/three/dispose-three";
import { refuseRemovedShadowKind } from "@/components/three/removed-shadow-kind";

interface PreparedStage {
  readonly scene: THREE.Scene;
  readonly camera: THREE.Camera;
  readonly renderer: THREE.WebGLRenderer;
}

/** A program as three.js keeps it; its type definitions leave this method out. */
interface PendingProgram {
  readonly isReady: () => boolean;
}

type SurfaceMaterial = THREE.Material & { readonly map?: THREE.Texture | null };

const READY_CHECK_MILLISECONDS = 10;
/** three.js draws the shadow of a surface from its far side. */
const SHADOW_SIDES: Readonly<Record<THREE.Side, THREE.Side>> = {
  [THREE.FrontSide]: THREE.BackSide,
  [THREE.BackSide]: THREE.FrontSide,
  [THREE.DoubleSide]: THREE.DoubleSide,
};

const materialsOf = (object: THREE.Object3D): SurfaceMaterial[] =>
  object instanceof THREE.Mesh ? compact(castArray<SurfaceMaterial>(object.material)) : [];

const isSeeThrough = (material: THREE.Material) =>
  material instanceof THREE.MeshPhysicalMaterial && material.transmission > 0;

const shadowSideOf = ({ side, shadowSide }: SurfaceMaterial) => shadowSide ?? SHADOW_SIDES[side];
const shadowKindOf = (material: SurfaceMaterial) => `${Boolean(material.map)}-${shadowSideOf(material)}`;

/** A mesh drawn with the same program three.js will use for the shadow of this material. */
const createShadowSample = (material: SurfaceMaterial) => {
  const side = shadowSideOf(material);
  const depthPacking = THREE.RGBADepthPacking;
  const shadowMaterial = new THREE.MeshDepthMaterial({ depthPacking, side, map: material.map ?? null });
  return new THREE.Mesh(new THREE.BufferGeometry(), shadowMaterial);
};

const castsShadow = ({ castShadow }: THREE.Object3D) => castShadow;

/** One sample for every kind of shadow in the scene. */
function createShadowSamples(sceneObjects: readonly THREE.Object3D[]) {
  const shadowCasters = sceneObjects.filter(castsShadow);
  const shadowedMaterials = uniqBy(flatMap(shadowCasters, materialsOf), shadowKindOf);
  return map(shadowedMaterials, createShadowSample);
}

const canTellReadiness = (program: object): program is PendingProgram => "isReady" in program;
const isProgramReady = (program: PendingProgram) => program.isReady();

/** Waits until every program is ready, or until the scene is no longer wanted: a freed program never becomes ready. */
async function waitForPrograms(programs: readonly PendingProgram[], signal?: AbortSignal): Promise<void> {
  if (signal?.aborted || every(programs, isProgramReady)) return;
  const waitBeforeNextCheck = (resolve: VoidFunction) => setTimeout(resolve, READY_CHECK_MILLISECONDS);
  await new Promise<void>(waitBeforeNextCheck);
  return waitForPrograms(programs, signal);
}

const disposeSample = ({ geometry, material }: THREE.Mesh<THREE.BufferGeometry, THREE.MeshDepthMaterial>) => {
  geometry.dispose();
  material.dispose();
};

/**
 * Has the graphics card prepare every program the scene draws with, on its own time. A program is otherwise prepared
 * the moment it is first used, and the page stands still meanwhile: seconds, the first time a browser shows the scene.
 *
 * Besides what is drawn straight onto the page, shadows and whatever is seen through glass or water are first drawn
 * into pictures of their own, which takes other programs. Returns what frees the samples made for the shadows; the
 * programs stay ready for as long as the samples are kept. Aborting `signal` ends the wait early, so the scene may be
 * freed at once.
 */
export async function prepareShaders(
  { scene, camera, renderer }: PreparedStage,
  signal?: AbortSignal
): Promise<VoidFunction> {
  refuseRemovedShadowKind(renderer);
  const sceneObjects = flattenTree(scene);
  const shadowSamples = createShadowSamples(sceneObjects);
  const isSeenThroughGlass = some(flatMap(sceneObjects, materialsOf), isSeeThrough);

  const pictureTarget = new THREE.WebGLRenderTarget(1, 1);
  renderer.setRenderTarget(pictureTarget);
  // `add()` with nothing to add reports an error, so a scene that casts no shadows skips this pass.
  if (shadowSamples.length > 0) renderer.compile(new THREE.Group().add(...shadowSamples), camera, scene);
  if (isSeenThroughGlass) renderer.compile(scene, camera);
  renderer.setRenderTarget(null);
  pictureTarget.dispose();
  renderer.compile(scene, camera);

  const { programs } = renderer.info;
  await waitForPrograms(filter(programs, canTellReadiness), signal);
  return () => forEach(shadowSamples, disposeSample);
}
