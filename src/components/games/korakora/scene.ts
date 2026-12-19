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

interface LayerState {
  plan: Plan | null;
  step: number;
  harbours: { readonly a: Harbour; readonly b: Harbour } | null;
  fleet: Fleet | null;
  plaques: Plaques | null;
  pages: { readonly prev: ReturnType<typeof makePage>; readonly next: ReturnType<typeof makePage> } | null;
  rest: THREE.Group | null;
  scenery: ReturnType<typeof buildScenery> | null;
}

export function buildScene(stage: IsoStage, spec: Spec, labels: Labels) {
  const { islandSign, islandA, islandB, pagePrev, pageNext } = labels;
  const { steps, a, b } = spec;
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
    harbours: null,
    fleet: null,
    plaques: null,
    pages: null,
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

  const islandSigns = (plan: Plan) => {
    const { isleA, isleB } = plan;
    const group = new THREE.Group();
    const signs = [
      { text: fill(islandSign, { island: islandA, set: a.set }), at: isleA, border: palette.soga },
      { text: fill(islandSign, { island: islandB, set: b.set }), at: isleB, border: palette.nila },
    ];
    signs.forEach((sign) => {
      const { border, at } = sign;
      const sprite = label(sign.text, { color: palette.ink, background: palette.paper, border, size: SIZE.island });
      sprite.scale.multiplyScalar(plan.k);
      sprite.position.set(0, at.y, at.z);
      group.add(sprite);
    });
    return group;
  };

  const place = (plan: Plan) => {
    [layer.harbours?.a.group, layer.harbours?.b.group, layer.fleet?.group, layer.rest, layer.scenery?.group, layer.pages?.prev.group, layer.pages?.next.group].forEach(
      (group) => group && dropObject(group)
    );
    const harbours = { a: makeHarbour("a", plan, palette), b: makeHarbour("b", plan, palette) };
    const fleet = makeFleet(spec, plan, palette);
    const rest = islandSigns(plan);
    const scenery = buildScenery(plan.scenery, palette);
    const pages = plan.isPaged ? { prev: makePage(-1, pagePrev, plan, palette), next: makePage(1, pageNext, plan, palette) } : null;
    site.add(scenery.group, harbours.a.group, harbours.b.group, fleet.group, rest);
    if (pages) site.add(pages.prev.group, pages.next.group);
    Object.assign(layer, { plan, harbours, fleet, rest, scenery, pages });
    showStep(layer.step);
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (point: THREE.Vector3) => site.localToWorld(point.clone());

  const tick = (deltaSeconds: number, elapsed: number) => {
    layer.scenery?.tick(elapsed);
    layer.fleet?.tick(deltaSeconds, elapsed);
    layer.plaques?.tick(deltaSeconds);
  };

  return { site, hover, layer, palette, place, showStep, world, tick };
}

export type Scene = ReturnType<typeof buildScene>;
