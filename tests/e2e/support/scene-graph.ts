import type { Page } from "@playwright/test";

const SCENES_KEY = "__daluangScenes";

interface ObservedObject {
  readonly isScene?: boolean;
}

/**
 * Runs in the page, before its own scripts. Three hands every scene it builds to the devtools hook when one is
 * present, so the test can see which objects a scene really draws, not only whether its frame is shown.
 */
const collectScenes = (scenesKey: string) => {
  const scenes: ObservedObject[] = [];
  const hub = new EventTarget();
  const keepScene = (event: Event) => {
    const detail: ObservedObject | undefined = Reflect.get(event, "detail");
    if (detail?.isScene) scenes.push(detail);
  };
  hub.addEventListener("observe", keepScene);
  Object.assign(window, { __THREE_DEVTOOLS__: hub, [scenesKey]: scenes });
};

type VisitObject = (object: SceneObject) => void;

interface SceneObject {
  readonly visible: boolean;
  readonly isMesh?: boolean;
  readonly parent: SceneObject | null;
  traverse(visit: VisitObject): void;
}

/**
 * Meshes of the richest scene on the page that would be drawn: shown themselves and every group above them shown.
 * Finishing passes build scenes of their own, each one always-shown triangle over the screen; only the scene with
 * the most meshes is the world itself.
 */
const countShownMeshes = (scenesKey: string) => {
  const scenes: SceneObject[] = Reflect.get(window, scenesKey) ?? [];
  const isShownAll = (object: SceneObject | null): boolean => !object || (object.visible && isShownAll(object.parent));
  const meshesOf = (scene: SceneObject) => {
    const meshes: SceneObject[] = [];
    const keepMesh = (object: SceneObject) => {
      if (object.isMesh) meshes.push(object);
    };
    scene.traverse(keepMesh);
    return meshes;
  };
  const byMeshCount = (first: SceneObject[], second: SceneObject[]) => second.length - first.length;
  const [world = []] = scenes.map(meshesOf).sort(byMeshCount);
  return world.filter(isShownAll).length;
};

/** Call before opening the page. */
export const watchSceneGraphs = (page: Page) => page.addInitScript(collectScenes, SCENES_KEY);
export const shownMeshCount = (page: Page) => page.evaluate(countShownMeshes, SCENES_KEY);
