import * as THREE from "three";
import { map } from "lodash-es";
import { makeMarker } from "../engine";
import type { IsoStage } from "../engine";
import { addAll } from "@/lib/three-add";
import { SIZE, type Plan } from "./plan";
import { makePlaques, type Plaques } from "./plaques";
import { makePost, type Post } from "./post";
import { buildScenery } from "./scenery";
import { dropObject, label } from "./sprites";
import { plaquesOf } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Builds the lake for one level: the scenery, one gauge station per basin
 * with its name in front, and the plaques of the current step. `place` lays
 * everything out by a plan (text scale) and rebuilds what follows it;
 * `showStep` swaps the plaques.
 */

export const SITE_TURN = Math.PI / 4;

interface LayerState {
  plan: Plan | null;
  step: number;
  posts: Post[];
  plaques: Plaques | null;
  rest: THREE.Group | null;
  scenery: ReturnType<typeof buildScenery> | null;
}

export function buildScene(stage: IsoStage, spec: Spec, labels: Labels) {
  const { steps, basins } = spec;
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const hover = makeMarker(palette.ink, 0.5);
  hover.visible = false;
  site.add(hover);

  const layer: LayerState = {
    plan: null,
    step: 0,
    posts: [],
    plaques: null,
    rest: null,
    scenery: null,
  };

  const showStep = (index: number) => {
    layer.step = index;
    const { plan } = layer;
    if (layer.plaques) dropObject(layer.plaques.group);
    layer.plaques = null;
    if (!plan) return;
    const plaques = makePlaques(plaquesOf(labels, spec, steps[index]), plan.plaques[index] ?? [], plan, palette);
    site.add(plaques.group);
    layer.plaques = plaques;
  };

  const names = (plan: Plan) => {
    const { postX, name } = plan;
    const group = new THREE.Group();
    basins.forEach((basin, index) => {
      const sign = label(basin.sign ?? basin.name, { color: palette.ink, background: palette.paperDeep, border: palette.nila, size: SIZE.name });
      sign.scale.multiplyScalar(plan.k);
      sign.position.set(postX(index), name.y, name.z);
      group.add(sign);
    });
    return group;
  };

  const place = (plan: Plan) => {
    [...map(layer.posts, "group"), layer.rest, layer.scenery?.group].forEach((group) => group && dropObject(group));
    const posts = map(basins, ({ id }, index) => {
      const post = makePost(id, index, plan, palette, labels.more);
      post.group.position.x = plan.postX(index);
      return post;
    });
    const rest = names(plan);
    const scenery = buildScenery(plan.scenery, palette);
    addAll(site, scenery.group, ...map(posts, "group"), rest);
    Object.assign(layer, { plan, posts, rest, scenery });
    showStep(layer.step);
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (point: THREE.Vector3) => site.localToWorld(point.clone());
  const postOf = (id: string) => layer.posts.find((post) => post.id === id) ?? null;

  const tick = (deltaSeconds: number, elapsed: number) => {
    layer.scenery?.tick(elapsed);
    layer.posts.forEach(({ tick }) => tick(deltaSeconds));
    layer.plaques?.tick(deltaSeconds);
  };

  return { site, hover, layer, palette, place, showStep, world, postOf, tick };
}

export type Scene = ReturnType<typeof buildScene>;
