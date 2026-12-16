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

export function buildScene(stage: IsoStage, spec: Spec, labels: Labels) {
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const hover = makeMarker(palette.ink, 0.5);
  hover.visible = false;
  site.add(hover);

  const layer = {
    plan: null as Plan | null,
    step: 0,
    posts: [] as Post[],
    plaques: null as Plaques | null,
    rest: null as THREE.Group | null,
    scenery: null as ReturnType<typeof buildScenery> | null,
  };

  const showStep = (i: number) => {
    layer.step = i;
    const plan = layer.plan;
    if (layer.plaques) dropObject(layer.plaques.group);
    layer.plaques = null;
    if (!plan) return;
    const plaques = makePlaques(plaquesOf(labels, spec, spec.steps[i]), plan.plaques[i] ?? [], plan, palette);
    site.add(plaques.group);
    layer.plaques = plaques;
  };

  const names = (plan: Plan) => {
    const group = new THREE.Group();
    spec.basins.forEach((b, i) => {
      const sign = label(b.sign ?? b.name, { color: palette.ink, background: palette.paperDeep, border: palette.nila, size: SIZE.name });
      sign.scale.multiplyScalar(plan.k);
      sign.position.set(plan.postX(i), plan.name.y, plan.name.z);
      group.add(sign);
    });
    return group;
  };

  const place = (plan: Plan) => {
    [...map(layer.posts, "group"), layer.rest, layer.scenery?.group].forEach((g) => g && dropObject(g));
    const posts = map(spec.basins, (b, i) => {
      const post = makePost(b.id, i, plan, palette, labels.more);
      post.group.position.x = plan.postX(i);
      return post;
    });
    const rest = names(plan);
    const scenery = buildScenery(plan.scenery, palette);
    addAll(site, scenery.group, ...map(posts, "group"), rest);
    Object.assign(layer, { plan, posts, rest, scenery });
    showStep(layer.step);
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (p: THREE.Vector3) => site.localToWorld(p.clone());
  const postOf = (id: string) => layer.posts.find((p) => p.id === id) ?? null;

  const tick = (dt: number, elapsed: number) => {
    layer.scenery?.tick(elapsed);
    layer.posts.forEach((p) => p.tick(dt));
    layer.plaques?.tick(dt);
  };

  return { site, hover, layer, palette, place, showStep, world, postOf, tick };
}

export type Scene = ReturnType<typeof buildScene>;
