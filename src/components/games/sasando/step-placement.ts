import * as THREE from "three";
import type { IsometricStage } from "../engine";
import { addAll } from "@/lib/three-add";
import { makeBeads, type Beads } from "./beads";
import { makeBoard, type Board, type StringLook } from "./board";
import { makeMarks, type Marks } from "./marks";
import { makeNoteboard, type Noteboard } from "./noteboard";
import type { Picture } from "./picture-base";
import type { Plan } from "./plan";
import { type PlaqueLook, type Plaques } from "./plaques";
import { makeRulerRows, type RulerRows } from "./ruler-rows";
import { buildScenery } from "./scenery";
import { dropObject } from "./sprites";

interface LayerPart {
  group: THREE.Group;
}

export interface Layer {
  plan: Plan | null;
  board: Board | null;
  rows: RulerRows | null;
  beads: Beads | null;
  marks: Marks | null;
  notes: Noteboard | null;
  plaques: Plaques | null;
  scenery: ReturnType<typeof buildScenery> | null;
}

export interface ViewState {
  step: number;
  picture: Picture | null;
  low: number;
  high: number;
  toLow: number;
  toHigh: number;
  looks: StringLook[];
  plaqueLook: (id: string) => PlaqueLook;
}

export type PlaqueLookFunction = (id: string) => PlaqueLook;

export interface StepPlacementContext {
  layer: Layer;
  palette: IsometricStage["palette"];
  site: THREE.Group<THREE.Object3DEventMap>;
  showStep: (index: number) => void;
  view: ViewState;
  apply: (picture: Picture) => void;
  setLooks: (looks: StringLook[], plaqueLook: PlaqueLookFunction) => void;
}

export const createStepPlacement = ({
  layer,
  palette,
  site,
  showStep,
  view,
  apply,
  setLooks,
}: StepPlacementContext) => {
  const place = (plan: Plan) => {
    const dropLayerGroup = (part: LayerPart | null) => part && dropObject(part.group);
    [layer.board, layer.rows, layer.beads, layer.marks, layer.notes, layer.scenery].forEach(dropLayerGroup);
    const fresh = {
      plan,
      board: makeBoard(plan, palette),
      rows: makeRulerRows(plan, palette),
      beads: makeBeads(plan, palette),
      marks: makeMarks(plan, palette),
      notes: makeNoteboard(plan, palette),
      scenery: buildScenery(plan.scenery, palette),
    };
    addAll(
      site,
      fresh.scenery.group,
      fresh.board.group,
      fresh.rows.group,
      fresh.beads.group,
      fresh.marks.group,
      fresh.notes.group
    );
    Object.assign(layer, fresh);
    showStep(view.step);
    if (view.picture) apply(view.picture);
    setLooks(view.looks, view.plaqueLook);
  };

  return { place };
};
