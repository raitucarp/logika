import * as THREE from "three";
import { clamp } from "lodash-es";
import type { IsoStage } from "../engine";
import { addAll } from "@/lib/three-add";
import { makeBeads, type Beads } from "./beads";
import { makeBoard, type Board, type StringLook } from "./board";
import { makeMarks, type Marks } from "./marks";
import { makeNoteboard, type Noteboard } from "./noteboard";
import type { Picture } from "./picture-base";
import type { Plan } from "./plan";
import { makePlaques, type PlaqueLook, type Plaques } from "./plaques";
import { makeRulerRows, type RulerRows } from "./ruler-rows";
import { buildScenery } from "./scenery";
import { dropObject } from "./sprites";
import { plaquesOf } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Builds the workshop for one level: the scenery, the tuning frame with its
 * ruler, rows, beads and marks, the note board, and the plaques of the
 * current step. `place` lays everything out by a plan (and rebuilds what
 * depends on its sizes); `apply` shows a picture; the pitch window glides
 * to its new range, and everything that hangs on a pitch follows it.
 */

export const SITE_TURN = Math.PI / 4;

interface Layer {
  plan: Plan | null;
  board: Board | null;
  rows: RulerRows | null;
  beads: Beads | null;
  marks: Marks | null;
  notes: Noteboard | null;
  plaques: Plaques | null;
  scenery: ReturnType<typeof buildScenery> | null;
}

export function buildScene(stage: IsoStage, spec: Spec, labels: Labels) {
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  addAll(root, site);
  const layer: Layer = { plan: null, board: null, rows: null, beads: null, marks: null, notes: null, plaques: null, scenery: null };
  const view = { step: 0, pic: null as Picture | null, lo: 0, hi: 1, toLo: 0, toHi: 1, looks: [] as StringLook[], plaqueLook: (() => "plain") as (id: string) => PlaqueLook };

  const showStep = (i: number) => {
    view.step = i;
    if (layer.plaques) dropObject(layer.plaques.group);
    layer.plaques = null;
    const plan = layer.plan;
    if (!plan) return;
    layer.plaques = makePlaques(plaquesOf(labels, spec.steps[i]), plan.plaques[i] ?? [], plan, palette);
    addAll(site, layer.plaques.group);
    layer.plaques.plaques.forEach((p) => p.setLook(view.plaqueLook(p.id)));
  };

  const apply = (pic: Picture) => {
    const first = !view.pic;
    view.pic = pic;
    Object.assign(view, { toLo: pic.lo, toHi: pic.hi }, first ? { lo: pic.lo, hi: pic.hi } : {});
    layer.rows?.setRuler(pic.ruler);
    layer.rows?.setRows(pic.rowTop, pic.rowBottom);
    layer.beads?.setTracks(pic.tracks, pic.beats);
    layer.marks?.set(pic);
    layer.notes?.set(pic.legend);
  };

  const setLooks = (looks: StringLook[], plaqueLook: (id: string) => PlaqueLook) => {
    Object.assign(view, { looks, plaqueLook });
    looks.forEach((l, n) => layer.board?.setLook(n, l));
    layer.plaques?.plaques.forEach((p) => p.setLook(plaqueLook(p.id)));
  };

  const place = (plan: Plan) => {
    [layer.board, layer.rows, layer.beads, layer.marks, layer.notes, layer.scenery].forEach((g) => g && dropObject(g.group));
    const fresh = {
      plan,
      board: makeBoard(plan, palette),
      rows: makeRulerRows(plan, palette),
      beads: makeBeads(plan, palette),
      marks: makeMarks(plan, palette),
      notes: makeNoteboard(plan, palette),
      scenery: buildScenery(plan.scenery, palette),
    };
    addAll(site, fresh.scenery.group, fresh.board.group, fresh.rows.group, fresh.beads.group, fresh.marks.group, fresh.notes.group);
    Object.assign(layer, fresh);
    showStep(view.step);
    if (view.pic) apply(view.pic);
    setLooks(view.looks, view.plaqueLook);
  };

  /** Height on the frame of a pitch in the current window (pitches outside rest on the rails). */
  const yOf = (v: number) => {
    const plan = layer.plan;
    if (!plan) return 0;
    const t = (v - view.lo) / Math.max(1e-12, view.hi - view.lo);
    return plan.yB + clamp(t, -0.03, 1.03) * (plan.yT - plan.yB);
  };
  const inside = (v: number) => v >= view.lo - 1e-12 && v <= view.hi + 1e-12;

  /** A site point at a string (or the frame's centre) half way up, for effects. */
  const spot = (turn: number | null) => {
    const plan = layer.plan;
    if (!plan) return new THREE.Vector3();
    return new THREE.Vector3(turn === null ? 0 : plan.xs(turn), (plan.yB + plan.yT) / 2, 0.3);
  };
  const world = (p: THREE.Vector3) => site.localToWorld(p.clone());

  const tick = (dt: number, elapsed: number) => {
    const ease = 1 - Math.exp(-dt * 5);
    view.lo += (view.toLo - view.lo) * ease;
    view.hi += (view.toHi - view.hi) * ease;
    layer.rows?.place(yOf, inside);
    layer.beads?.place(yOf, inside, elapsed);
    layer.marks?.place(yOf);
    layer.plaques?.tick(dt);
    layer.scenery?.tick(elapsed);
  };

  const plaqueIds = () => layer.plaques?.plaques.map((p) => p.id) ?? [];
  const pressPlaque = (id: string) => layer.plaques?.plaques.find((p) => p.id === id)?.press();

  return { site, layer, palette, place, showStep, apply, setLooks, spot, world, tick, plaqueIds, pressPlaque };
}

export type Scene = ReturnType<typeof buildScene>;
