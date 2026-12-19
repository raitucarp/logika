import * as THREE from "three";
import { forEach, fromPairs, map, mapValues } from "lodash-es";
import { makeMarker } from "../engine";
import type { IsoStage } from "../engine";
import { makeHouse, makeJetty, makePot } from "./ends";
import { makeItem } from "./items";
import { makePanel } from "./panel";
import type { ShapedPlan } from "./choose";
import { createRouteView } from "./route";
import { buildScenery } from "./scenery";
import { makeStation } from "./station";
import { isNumber } from "./rules";
import { dropObject } from "./sprites";
import type { Labels, Spec } from "./types";
import { addAll } from "@/lib/three-add";

/**
 * Builds the stilt village of one level for one plan (turned so the
 * walkway runs across the screen): the lake scenery, the stations, the
 * jetty, the Ondofolo's house or the serving pots, the order board, the
 * drawn line, the hover ring, and a layer for the batches on their way.
 */
export const SITE_TURN = Math.PI / 4;

export function buildScene(stage: IsoStage, spec: Spec, labels: Labels, plan: ShapedPlan) {
  const { spots, k, potSpots, panelAt } = plan;
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);

  const scenery = buildScenery(plan, palette);
  const stations = fromPairs(map(spec.stations, (station) => [station.id, makeStation(station, labels, palette, plan)]));
  forEach(stations, ({ group }, id) => group.position.set(spots[id].x, 0, spots[id].z));
  const jetty = makeJetty(palette);
  jetty.group.position.set(plan.jetty.x, 0, plan.jetty.z);
  const hasPots = !!spec.pots?.length;
  // With pots the dishes go to the pots, and the house would stand in their place.
  const house = hasPots ? null : makeHouse(labels, palette, k);
  house?.group.position.set(plan.house.x, 0, plan.house.z);
  const pots = fromPairs(map(spec.pots ?? [], (pot) => [pot, makePot(pot, labels, palette, plan)]));
  forEach(pots, ({ group }, p) => group.position.set(potSpots[p].x, 0, potSpots[p].z));
  const panel = makePanel(palette, k, plan.panel);
  panel.group.position.set(panelAt.x, panelAt.y, panelAt.z);
  const route = createRouteView(plan, palette, stations);
  const ring = makeMarker(palette.ink, 0.62);
  ring.visible = false;
  const tokens = new THREE.Group();
  if (house) site.add(house.group);
  site.add(scenery.group, jetty.group, ...map(stations, "group"), ...map(pots, "group"), panel.group, route.group, ring, tokens);

  /** The batch(es) of the chosen order, waiting on the jetty (or at the walkway's start). */
  const waiting = new THREE.Group();
  site.add(waiting);
  const lookOf = (v: string) => spec.looks?.[v] ?? (isNumber(v) ? "stack" : "noken");
  const showWaiting = (values: string[], at: THREE.Vector3) => {
    const key = values.join("|");
    if (waiting.userData.key === key) return;
    waiting.userData.key = key;
    [...waiting.children].forEach(dropObject);
    if (values.length === 0) return;
    addAll(waiting, ...map(values, (value, index) => {
      const item = makeItem(lookOf(value));
      item.position.set(at.x - 0.15 + (index % 2) * 0.32, at.y, at.z - 0.25 + Math.floor(index / 2) * 0.32);
      return item;
    }));
  };

  /** Hover ring under a point of the site (null hides it). */
  const markAt = (at: THREE.Vector3 | null, scale = 1) => {
    ring.visible = !!at;
    if (at) ring.position.set(at.x, at.y + 0.03, at.z);
    ring.scale.setScalar(scale);
  };

  const tick = (deltaSeconds: number, elapsed: number) => {
    scenery.tick(deltaSeconds, elapsed);
    forEach(stations, ({ tick }) => tick(deltaSeconds, elapsed));
    forEach(pots, ({ tick }) => tick(deltaSeconds));
    waiting.position.y = Math.sin(elapsed * 2) * 0.02;
    if (house) house.chief.rotation.y = Math.sin(elapsed * 0.5) * 0.4;
    jetty.nelson.rotation.y = Math.sin(elapsed * 1.1) * 0.6;
  };

  const stationAt = mapValues(spots, ({ x, z }) => new THREE.Vector3(x, 0, z));
  return { site, plan, palette, stations, pots, house, jetty, panel, route, tokens, stationAt, lookOf, showWaiting, markAt, tick };
}

export type Scene = ReturnType<typeof buildScene>;
