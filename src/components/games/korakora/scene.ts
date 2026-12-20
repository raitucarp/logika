import * as THREE from "three";
import { makeMarker } from "../engine";
import type { IsometricStage } from "../engine";
import { makeFleet, type Fleet } from "./fleet";
import { makeHarbour, type Harbour } from "./harbour";
import { SIZE, type Plan } from "./plan";
import { makePage, makePlaques, type Plaques } from "./plaques";
import { buildScenery } from "./scenery";
import { dropObject, label } from "./sprites";
import { fill, plaquesOf } from "./text";
import type { Labels, Specification } from "./types";

interface Sign {
  text: string;
  at: { z: number; y: number };
  border: string;
}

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
  harbours: { readonly first: Harbour; readonly second: Harbour } | null;
  fleet: Fleet | null;
  plaques: Plaques | null;
  pages: { readonly previous: ReturnType<typeof makePage>; readonly next: ReturnType<typeof makePage> } | null;
  rest: THREE.Group | null;
  scenery: ReturnType<typeof buildScenery> | null;
}

const dropSceneGroup = (group: THREE.Group | null | undefined) => group && dropObject(group);

export function buildScene(stage: IsometricStage, specification: Specification, labels: Labels) {
  const { islandSign, firstIsland, secondIsland, pagePrevious, pageNext } = labels;
  const { steps, first, second } = specification;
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
    const plaques = makePlaques(
      plaquesOf(labels, specification, steps[index]),
      plan.plaques[index] ?? [],
      plan,
      palette
    );
    site.add(plaques.group);
    layer.plaques = plaques;
  };

  const islandSigns = (plan: Plan) => {
    const { firstIsle, secondIsle } = plan;
    const group = new THREE.Group();
    const signs = [
      { text: fill(islandSign, { island: firstIsland, set: first.set }), at: firstIsle, border: palette.soga },
      { text: fill(islandSign, { island: secondIsland, set: second.set }), at: secondIsle, border: palette.nila },
    ];
    const addIslandSign = (sign: Sign) => {
      const { border, at } = sign;
      const sprite = label(sign.text, { color: palette.ink, background: palette.paper, border, size: SIZE.island });
      sprite.scale.multiplyScalar(plan.textScale);
      sprite.position.set(0, at.y, at.z);
      group.add(sprite);
    };
    signs.forEach(addIslandSign);
    return group;
  };

  const place = (plan: Plan) => {
    [
      layer.harbours?.first.group,
      layer.harbours?.second.group,
      layer.fleet?.group,
      layer.rest,
      layer.scenery?.group,
      layer.pages?.previous.group,
      layer.pages?.next.group,
    ].forEach(dropSceneGroup);
    const harbours = { first: makeHarbour("first", plan, palette), second: makeHarbour("second", plan, palette) };
    const fleet = makeFleet(specification, plan, palette);
    const rest = islandSigns(plan);
    const scenery = buildScenery(plan.scenery, palette);
    const pages = plan.isPaged
      ? { previous: makePage(-1, pagePrevious, plan, palette), next: makePage(1, pageNext, plan, palette) }
      : null;
    site.add(scenery.group, harbours.first.group, harbours.second.group, fleet.group, rest);
    if (pages) site.add(pages.previous.group, pages.next.group);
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
