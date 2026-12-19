import * as THREE from "three";
import { flatMap, fromPairs, map, uniq } from "lodash-es";
import { makeMarker } from "../engine";
import type { IsoStage } from "../engine";
import { makeBoard } from "./board";
import { makeDancer, type Dancer } from "./dancer";
import { makeMat, type Mat } from "./mat";
import { SIZE, type Plan } from "./plan";
import type { RoundInfo } from "./round";
import { makeSash, type Sash } from "./sash";
import { buildScenery } from "./scenery";
import { dropObject, label, scaleText } from "./sprites";
import type { Labels, Spec } from "./types";
import { addAll } from "@/lib/three-add";

/**
 * Builds the performance of one level: the village scenery, Aman Sabri's
 * board with its buttons, and per round the saf of dancers, the row of mats,
 * one sash per dancer and the "…" of an endless saf. `place` lays everything
 * out by a plan (wide or tall canvas, text scale); `setRound` rebuilds the rows.
 */

export const SITE_TURN = Math.PI / 4;
const PLUM = "#6b3a5a";

interface SceneLayer {
  plan: Plan | null;
  info: RoundInfo | null;
  scenery: ReturnType<typeof buildScenery> | null;
  rows: THREE.Group;
  dancers: Map<string, Dancer>;
  names: Map<string, THREE.Sprite>;
  mats: Map<string, Mat>;
  sashes: Map<string, Sash>;
  dots: THREE.Sprite[];
}

export function buildScene(stage: IsoStage, spec: Spec, labels: Labels) {
  const { dotsSign } = labels;
  const { rounds } = spec;
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const inks = [palette.soga, palette.nila, palette.gold, palette.sage, palette.clay, PLUM, palette.ink];
  const colorOf = (ids: string[], shift: number) => fromPairs(map(ids, (id, index) => [id, inks[(index + shift) % inks.length]]));
  const dancerInk = colorOf(uniq(flatMap(rounds, ({ dancers }) => dancers)), 0);
  const matInk = colorOf(uniq(flatMap(rounds, ({ mats }) => mats)), 1);
  const board = makeBoard(labels, palette);
  const hover = makeMarker(palette.ink, 0.55);
  const select = makeMarker(palette.gold, 0.5);
  hover.visible = select.visible = false;
  site.add(hover, select);
  const nameOpts = { color: palette.ink, background: palette.paper, border: palette.ink, size: SIZE.name };
  const dotsOpts = { color: palette.ink, size: SIZE.dots };

  const layer: SceneLayer = {
    plan: null,
    info: null,
    scenery: null,
    rows: new THREE.Group(),
    dancers: new Map<string, Dancer>(),
    names: new Map<string, THREE.Sprite>(),
    mats: new Map<string, Mat>(),
    sashes: new Map<string, Sash>(),
    dots: [],
  };
  site.add(layer.rows);

  const dancerPos = (id: string) => layer.dancers.get(id)?.group.position ?? null;
  const matPos = (id: string) => layer.mats.get(id)?.group.position ?? null;

  /** Puts the rows of the round where the plan wants them. */
  const placeRows = () => {
    const { plan, info } = layer;
    if (!plan || !info) return;
    const { dancers, mats } = info.spec;
    dancers.forEach((id, index) => {
      layer.dancers.get(id)?.group.position.copy(plan.dancer(index, dancers.length));
      layer.names.get(id)?.position.set(0, plan.nameY(index), 0);
    });
    mats.forEach((id, index) => {
      const m = layer.mats.get(id);
      m?.group.position.copy(plan.mat(index, mats.length));
      m?.tag.position.set(0, 0.05, plan.labelDz(index));
      m?.chip.position.set(0, plan.chipY, 0);
    });
    const [d, m] = layer.dots;
    if (d && m) {
      d.position.copy(plan.dancer(dancers.length - 1, dancers.length)).add(new THREE.Vector3(plan.dotsDx, 0.5, 0));
      m.position.copy(plan.mat(mats.length - 1, mats.length)).add(new THREE.Vector3(plan.dotsDx, 0.2, 0));
    }
    scaleText(layer.rows, plan.k);
  };

  const setRound = (info: RoundInfo) => {
    const { spec } = info;
    layer.sashes.forEach(({ drop }) => drop());
    dropObject(layer.rows);
    const rows = new THREE.Group();
    const dancers = map(spec.dancers, (id) => makeDancer(id, dancerInk[id] ?? palette.soga, palette.gold));
    const names = map(dancers, ({ id, group }) => {
      const sprite = label(info.label(id), nameOpts);
      group.add(sprite);
      return [id, sprite] as const;
    });
    const mats = map(spec.mats, (id) => makeMat(id, info.label(id), matInk[id] ?? palette.nila, palette));
    const dots = spec.endless ? [label(dotsSign, dotsOpts), label(dotsSign, dotsOpts)] : [];
    addAll(rows, ...map(dancers, "group"), ...map(mats, "group"), ...dots);
    site.add(rows);
    Object.assign(layer, {
      info,
      rows,
      dots,
      dancers: new Map(map(dancers, (dancer) => [dancer.id, dancer])),
      names: new Map(names),
      mats: new Map(map(mats, (mat) => [mat.id, mat])),
      sashes: new Map(map(dancers, ({ id }) => [id, makeSash(rows)])),
    });
    placeRows();
  };

  const place = (plan: Plan) => {
    layer.plan = plan;
    if (layer.scenery) dropObject(layer.scenery.group);
    layer.scenery = buildScenery(plan.scenery, palette, matInk[rounds[0]?.mats[0] ?? ""] ?? palette.nila);
    site.add(layer.scenery.group);
    board.place(plan, site);
    placeRows();
  };

  const tick = (deltaSeconds: number, elapsed: number) => {
    layer.scenery?.tick(elapsed);
    board.tick(deltaSeconds, elapsed);
  };

  return { site, board, hover, select, layer, dancerInk, dancerPos, matPos, setRound, place, tick };
}

export type Scene = ReturnType<typeof buildScene>;
