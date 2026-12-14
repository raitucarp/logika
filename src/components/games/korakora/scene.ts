import * as THREE from "three";
import { makeMarker } from "../engine";
import type { IsoStage } from "../engine";
import { makeFleet, type Fleet } from "./fleet";
import { makeHarbour, type Harbour } from "./harbour";
import { SIZE, type Plan } from "./plan";
import { makePage, makePlaques, type Plaques } from "./plaques";
import { buildScenery } from "./scenery";
import { dropObject, label } from "./sprites";
import { fill, plaquesOf } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Builds the strait for one level: the scenery, both harbours, both fleets,
 * the island signs, the page buttons and the plaques of the current step.
 * `place` lays everything out by a plan (window, text scale) and rebuilds
 * the pieces whose sizes follow it; `showStep` swaps the plaques.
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
    harbours: null as { a: Harbour; b: Harbour } | null,
    fleet: null as Fleet | null,
    plaques: null as Plaques | null,
    pages: null as { prev: ReturnType<typeof makePage>; next: ReturnType<typeof makePage> } | null,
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

  const islandSigns = (plan: Plan) => {
    const group = new THREE.Group();
    const signs = [
      { text: fill(labels.islandSign, { island: labels.islandA, set: spec.a.set }), at: plan.isleA, border: palette.soga },
      { text: fill(labels.islandSign, { island: labels.islandB, set: spec.b.set }), at: plan.isleB, border: palette.nila },
    ];
    signs.forEach((s) => {
      const sprite = label(s.text, { color: palette.ink, background: palette.paper, border: s.border, size: SIZE.island });
      sprite.scale.multiplyScalar(plan.k);
      sprite.position.set(0, s.at.y, s.at.z);
      group.add(sprite);
    });
    return group;
  };

  const place = (plan: Plan) => {
    [layer.harbours?.a.group, layer.harbours?.b.group, layer.fleet?.group, layer.rest, layer.scenery?.group, layer.pages?.prev.group, layer.pages?.next.group].forEach(
      (g) => g && dropObject(g)
    );
    const harbours = { a: makeHarbour("a", plan, palette), b: makeHarbour("b", plan, palette) };
    const fleet = makeFleet(spec, plan, palette);
    const rest = islandSigns(plan);
    const scenery = buildScenery(plan.scenery, palette);
    const pages = plan.paged ? { prev: makePage(-1, labels.pagePrev, plan, palette), next: makePage(1, labels.pageNext, plan, palette) } : null;
    site.add(scenery.group, harbours.a.group, harbours.b.group, fleet.group, rest);
    if (pages) site.add(pages.prev.group, pages.next.group);
    Object.assign(layer, { plan, harbours, fleet, rest, scenery, pages });
    showStep(layer.step);
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (p: THREE.Vector3) => site.localToWorld(p.clone());

  const tick = (dt: number, elapsed: number) => {
    layer.scenery?.tick(elapsed);
    layer.fleet?.tick(dt, elapsed);
    layer.plaques?.tick(dt);
  };

  return { site, hover, layer, palette, place, showStep, world, tick };
}

export type Scene = ReturnType<typeof buildScene>;
