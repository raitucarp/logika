import * as THREE from "three";
import { clamp } from "lodash-es";
import type { IsometricStage } from "../engine";
import { addAll } from "@/lib/three-add";
import { type StringLook } from "./board";
import type { Picture } from "./picture-base";
import { makePlaques, type PlaqueLook } from "./plaques";
import { dropObject } from "./sprites";
import { plaquesOf } from "./plaque-items";
import type { Labels, Specification } from "./types";
import type { Layer, ViewState, PlaqueLookFunction } from "./step-placement";
import { createStepPlacement } from "./step-placement";

interface ShowStepLookInput {
  setLook: (look: PlaqueLook) => void;
  id: string;
}

interface ReadIdInput {
  id: string;
}

/**
 * Builds the workshop for one level: the scenery, the tuning frame with its
 * ruler, rows, beads and marks, the note board, and the plaques of the
 * current step. `place` lays everything out by a plan (and rebuilds what
 * depends on its sizes); `apply` shows a picture; the pitch window glides
 * to its new range, and everything that hangs on a pitch follows it.
 */

export const SITE_TURN = Math.PI / 4;

const readId = ({ id }: ReadIdInput) => id;

export function buildScene(stage: IsometricStage, specification: Specification, labels: Labels) {
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  addAll(root, site);
  const layer: Layer = {
    plan: null,
    board: null,
    rows: null,
    beads: null,
    marks: null,
    notes: null,
    plaques: null,
    scenery: null,
  };
  const view: ViewState = {
    step: 0,
    picture: null,
    low: 0,
    high: 1,
    toLow: 0,
    toHigh: 1,
    looks: [],
    plaqueLook: () => "plain",
  };

  const showStep = (index: number) => {
    view.step = index;
    if (layer.plaques) dropObject(layer.plaques.group);
    layer.plaques = null;
    const { plan } = layer;
    if (!plan) return;
    layer.plaques = makePlaques(
      plaquesOf(labels, specification.steps[index]),
      plan.plaques[index] ?? [],
      plan,
      palette
    );
    addAll(site, layer.plaques.group);
    const showStepLook = ({ setLook, id }: ShowStepLookInput) => setLook(view.plaqueLook(id));
    layer.plaques.plaques.forEach(showStepLook);
  };

  const apply = (picture: Picture) => {
    const { ruler, rowTop, rowBottom, legend } = picture;
    const isFirst = !view.picture;
    view.picture = picture;
    Object.assign(
      view,
      { toLow: picture.low, toHigh: picture.high },
      isFirst ? { low: picture.low, high: picture.high } : {}
    );
    layer.rows?.setRuler(ruler);
    layer.rows?.setRows(rowTop, rowBottom);
    layer.beads?.setTracks(picture.tracks, picture.isBeating);
    layer.marks?.set(picture);
    layer.notes?.set(legend);
  };

  const setLooks = (looks: StringLook[], plaqueLook: PlaqueLookFunction) => {
    Object.assign(view, { looks, plaqueLook });
    const setLookStringLook = (stringLook: StringLook, index: number) => layer.board?.setLook(index, stringLook);
    looks.forEach(setLookStringLook);
    const refreshPlaqueLook = ({ setLook, id }: ShowStepLookInput) => setLook(plaqueLook(id));
    layer.plaques?.plaques.forEach(refreshPlaqueLook);
  };
  const { place } = createStepPlacement({ layer, palette, site, showStep, view, apply, setLooks });

  /** Height on the frame of a pitch in the current window (pitches outside rest on the rails). */
  const yOf = (pitch: number) => {
    const { plan } = layer;
    if (!plan) return 0;
    const progress = (pitch - view.low) / Math.max(1e-12, view.high - view.low);
    return plan.bottomY + clamp(progress, -0.03, 1.03) * (plan.topY - plan.bottomY);
  };
  const inside = (pitch: number) => pitch >= view.low - 1e-12 && pitch <= view.high + 1e-12;

  /** A site point at a string (or the frame's centre) half way up, for effects. */
  const spot = (turn: number | null) => {
    const { plan } = layer;
    if (!plan) return new THREE.Vector3();
    return new THREE.Vector3(turn === null ? 0 : plan.stringPositions(turn), (plan.bottomY + plan.topY) / 2, 0.3);
  };
  const world = (point: THREE.Vector3) => site.localToWorld(point.clone());

  const tick = (deltaSeconds: number, elapsed: number) => {
    const ease = 1 - Math.exp(-deltaSeconds * 5);
    view.low += (view.toLow - view.low) * ease;
    view.high += (view.toHigh - view.high) * ease;
    layer.rows?.place(yOf, inside);
    layer.beads?.place(yOf, inside, elapsed);
    layer.marks?.place(yOf);
    layer.plaques?.tick(deltaSeconds);
    layer.scenery?.tick(elapsed);
  };

  const plaqueIds = () => layer.plaques?.plaques.map(readId) ?? [];
  const pressPlaque = (id: string) => {
    const isPressedPlaque = (plaque: ReadIdInput) => plaque.id === id;
    return layer.plaques?.plaques.find(isPressedPlaque)?.press();
  };

  return { site, layer, palette, place, showStep, apply, setLooks, spot, world, tick, plaqueIds, pressPlaque };
}

export type Scene = ReturnType<typeof buildScene>;
