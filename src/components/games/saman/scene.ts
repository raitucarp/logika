import * as THREE from "three";
import { flatMap, fromPairs, map, uniq } from "lodash-es";
import { makeMarker } from "../engine";
import type { IsometricStage } from "../engine";
import { makeBoard } from "./board";
import { makeDancer, type Dancer } from "./dancer";
import { makeRug, type Material } from "./rug";
import { type Plan } from "./plan";
import { SIZE } from "./plan-sizes";
import type { RoundInformation } from "./round";
import { makeSash, type Sash } from "./sash";
import { buildScenery } from "./scenery";
import { dropObject, label, scaleText } from "./sprites";
import type { Labels, Specification } from "./types";
import { addAll } from "@/lib/three-add";
import { createDancerEntry, createRugEntry, dropSash, PLUM, readDancers, readRugs } from "./scene-helpers";
import type { CreateSashEntryResult, SceneLayer } from "./scene-types";

/**
 * Builds the performance of one level: the village scenery, Aman Sabri's
 * board with its buttons, and per round the saf of dancers, the row of mats,
 * one sash per dancer and the "…" of an endless saf. `place` lays everything
 * out by a plan (wide or tall canvas, text scale); `setRound` rebuilds the rows.
 */

export const SITE_TURN = Math.PI / 4;

export function buildScene(stage: IsometricStage, specification: Specification, labels: Labels) {
  const { dotsSign } = labels;
  const { rounds } = specification;
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const inks = [palette.soga, palette.nila, palette.gold, palette.sage, palette.clay, PLUM, palette.ink];
  const colorOf = (ids: string[], shift: number) => {
    const pairWithInk = (id: string, index: number): [string, string] => [id, inks[(index + shift) % inks.length]];
    return fromPairs(map(ids, pairWithInk));
  };
  const dancerInk = colorOf(uniq(flatMap(rounds, readDancers)), 0);
  const rugInk = colorOf(uniq(flatMap(rounds, readRugs)), 1);
  const board = makeBoard(labels, palette);
  const hover = makeMarker(palette.ink, 0.55);
  const select = makeMarker(palette.gold, 0.5);
  hover.visible = select.visible = false;
  site.add(hover, select);
  const nameOptions = { color: palette.ink, background: palette.paper, border: palette.ink, size: SIZE.name };
  const dotsOptions = { color: palette.ink, size: SIZE.dots };

  const layer: SceneLayer = {
    plan: null,
    information: null,
    scenery: null,
    rows: new THREE.Group(),
    dancers: new Map<string, Dancer>(),
    names: new Map<string, THREE.Sprite>(),
    rugs: new Map<string, Material>(),
    sashes: new Map<string, Sash>(),
    dots: [],
  };
  site.add(layer.rows);

  const dancerPosition = (id: string) => layer.dancers.get(id)?.group.position ?? null;
  const rugPosition = (id: string) => layer.rugs.get(id)?.group.position ?? null;

  /** Puts the rows of the round where the plan wants them. */
  const placeRows = () => {
    const { plan, information } = layer;
    if (!plan || !information) return;
    const { dancers, rugs } = information.specification;
    const placeDancer = (id: string, index: number) => {
      layer.dancers.get(id)?.group.position.copy(plan.dancer(index, dancers.length));
      layer.names.get(id)?.position.set(0, plan.nameY(index), 0);
    };
    dancers.forEach(placeDancer);
    const placeRug = (id: string, index: number) => {
      const rug = layer.rugs.get(id);
      rug?.group.position.copy(plan.material(index, rugs.length));
      rug?.tag.position.set(0, 0.05, plan.labelDeltaZ(index));
      rug?.chip.position.set(0, plan.chipY, 0);
    };
    rugs.forEach(placeRug);
    const [dancerDots, rugDots] = layer.dots;
    if (dancerDots && rugDots) {
      dancerDots.position
        .copy(plan.dancer(dancers.length - 1, dancers.length))
        .add(new THREE.Vector3(plan.dotsDeltaX, 0.5, 0));
      rugDots.position
        .copy(plan.material(rugs.length - 1, rugs.length))
        .add(new THREE.Vector3(plan.dotsDeltaX, 0.2, 0));
    }
    scaleText(layer.rows, plan.textScale);
  };

  const setRound = (information: RoundInformation) => {
    const { specification } = information;
    layer.sashes.forEach(dropSash);
    dropObject(layer.rows);
    const rows = new THREE.Group();
    const createDancer = (id: string) => makeDancer(id, dancerInk[id] ?? palette.soga, palette.gold);
    const dancers = map(specification.dancers, createDancer);
    const createNameEntry = ({ id, group }: Dancer) => {
      const sprite = label(information.label(id), nameOptions);
      group.add(sprite);
      return [id, sprite] as const;
    };
    const names = map(dancers, createNameEntry);
    const createMaterial = (id: string) => makeRug(id, information.label(id), rugInk[id] ?? palette.nila, palette);
    const materials = map(specification.rugs, createMaterial);
    const dots = specification.endless ? [label(dotsSign, dotsOptions), label(dotsSign, dotsOptions)] : [];
    addAll(rows, ...map(dancers, "group"), ...map(materials, "group"), ...dots);
    site.add(rows);
    const createSashEntry = ({ id }: Dancer): [string, CreateSashEntryResult] => [id, makeSash(rows)];
    Object.assign(layer, {
      information,
      rows,
      dots,
      dancers: new Map(map(dancers, createDancerEntry)),
      names: new Map(names),
      rugs: new Map(map(materials, createRugEntry)),
      sashes: new Map(map(dancers, createSashEntry)),
    });
    placeRows();
  };

  const place = (plan: Plan) => {
    layer.plan = plan;
    if (layer.scenery) dropObject(layer.scenery.group);
    layer.scenery = buildScenery(plan.scenery, palette, rugInk[rounds[0]?.rugs[0] ?? ""] ?? palette.nila);
    site.add(layer.scenery.group);
    board.place(plan, site);
    placeRows();
  };

  const tick = (deltaSeconds: number, elapsed: number) => {
    layer.scenery?.tick(elapsed);
    board.tick(deltaSeconds, elapsed);
  };

  return { site, board, hover, select, layer, dancerInk, dancerPosition, rugPosition, setRound, place, tick };
}

export type Scene = ReturnType<typeof buildScene>;
