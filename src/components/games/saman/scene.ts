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

export function buildScene(stage: IsoStage, spec: Spec, labels: Labels) {
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const inks = [palette.soga, palette.nila, palette.gold, palette.sage, palette.clay, PLUM, palette.ink];
  const colorOf = (ids: string[], shift: number) => fromPairs(map(ids, (id, i) => [id, inks[(i + shift) % inks.length]]));
  const dancerInk = colorOf(uniq(flatMap(spec.rounds, (r) => r.dancers)), 0);
  const matInk = colorOf(uniq(flatMap(spec.rounds, (r) => r.mats)), 1);
  const board = makeBoard(labels, palette);
  const hover = makeMarker(palette.ink, 0.55);
  const select = makeMarker(palette.gold, 0.5);
  hover.visible = select.visible = false;
  site.add(hover, select);
  const nameOpts = { color: palette.ink, background: palette.paper, border: palette.ink, size: SIZE.name };
  const dotsOpts = { color: palette.ink, size: SIZE.dots };

  const layer = {
    plan: null as Plan | null,
    info: null as RoundInfo | null,
    scenery: null as ReturnType<typeof buildScenery> | null,
    rows: new THREE.Group(),
    dancers: new Map<string, Dancer>(),
    names: new Map<string, THREE.Sprite>(),
    mats: new Map<string, Mat>(),
    sashes: new Map<string, Sash>(),
    dots: [] as THREE.Sprite[],
  };
  site.add(layer.rows);

  const dancerPos = (id: string) => layer.dancers.get(id)?.group.position ?? null;
  const matPos = (id: string) => layer.mats.get(id)?.group.position ?? null;

  /** Puts the rows of the round where the plan wants them. */
  const placeRows = () => {
    const { plan, info } = layer;
    if (!plan || !info) return;
    const { dancers, mats } = info.spec;
    dancers.forEach((id, i) => {
      layer.dancers.get(id)?.group.position.copy(plan.dancer(i, dancers.length));
      layer.names.get(id)?.position.set(0, plan.nameY(i), 0);
    });
    mats.forEach((id, j) => {
      const m = layer.mats.get(id);
      m?.group.position.copy(plan.mat(j, mats.length));
      m?.tag.position.set(0, 0.05, plan.labelDz(j));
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
    layer.sashes.forEach((s) => s.drop());
    dropObject(layer.rows);
    const rows = new THREE.Group();
    const dancers = map(info.spec.dancers, (id) => makeDancer(id, dancerInk[id] ?? palette.soga, palette.gold));
    const names = map(dancers, (d) => {
      const n = label(info.label(d.id), nameOpts);
      d.group.add(n);
      return [d.id, n] as const;
    });
    const mats = map(info.spec.mats, (id) => makeMat(id, info.label(id), matInk[id] ?? palette.nila, palette));
    const dots = info.spec.endless ? [label(labels.dotsSign, dotsOpts), label(labels.dotsSign, dotsOpts)] : [];
    addAll(rows, ...map(dancers, "group"), ...map(mats, "group"), ...dots);
    site.add(rows);
    Object.assign(layer, {
      info,
      rows,
      dots,
      dancers: new Map(map(dancers, (d) => [d.id, d])),
      names: new Map(names),
      mats: new Map(map(mats, (m) => [m.id, m])),
      sashes: new Map(map(dancers, (d) => [d.id, makeSash(rows)])),
    });
    placeRows();
  };

  const place = (plan: Plan) => {
    layer.plan = plan;
    if (layer.scenery) dropObject(layer.scenery.group);
    layer.scenery = buildScenery(plan.scenery, palette, matInk[spec.rounds[0]?.mats[0] ?? ""] ?? palette.nila);
    site.add(layer.scenery.group);
    board.place(plan, site);
    placeRows();
  };

  const tick = (dt: number, elapsed: number) => {
    layer.scenery?.tick(elapsed);
    board.tick(dt, elapsed);
  };

  return { site, board, hover, select, layer, dancerInk, dancerPos, matPos, setRound, place, tick };
}

export type Scene = ReturnType<typeof buildScene>;
