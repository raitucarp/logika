import { forEach, max } from "lodash-es";
import { makeMarker } from "../engine";
import type { IsoStage, Tweener } from "../engine";
import { buildBoard } from "./board";
import { makeCarpenter } from "./carpenter";
import { createFigures, HEAD_Y } from "./figures";
import { makeElder, makeGate, makeMessenger } from "./fixtures";
import { screenBox } from "./frame";
import { buildHouses, SIGN_Y } from "./house";
import { at, makeLayout, STEP } from "./layout";
import { createRopes } from "./ropes";
import { buildScenery } from "./scenery";
import { isAudit } from "./state";
import type { Labels, Spec } from "./types";

/** In-world text grows on portrait phones, where the village is fitted to the narrow width. */
const textScale = (stage: IsoStage) => {
  const rect = stage.canvas.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 && rect.width / rect.height < 1.1 ? 1.3 : 1;
};

/** Builds the whole village of one level and returns the handles the session drives. */
export function buildScene(stage: IsoStage, spec: Spec, labels: Labels, tween: Tweener) {
  const { palette, root } = stage;
  const ui = textScale(stage);
  const layout = makeLayout(spec.plots);
  // The hillside is backdrop only: it may be cropped and never sets the framing.
  const scenery = buildScenery(layout, palette);
  scenery.userData.noFrame = true;
  root.add(scenery);
  const houses = buildHouses(layout, palette, tween, ui);
  forEach(houses, (h) => root.add(h.group));

  const gate = makeGate(labels.gateSign, palette, ui);
  gate.group.position.copy(layout.gate);
  const elder = makeElder(isAudit(spec) ? labels.approveSign : labels.checkSign, palette, ui);
  elder.group.position.copy(layout.elder);
  const choices = Math.min(spec.villagers.length, 6);
  const carpenter = makeCarpenter(palette, Math.max(spec.roofs, spec.declare ? choices : 0), spec.declare ? choices : 0, labels.roofSign, ui);
  carpenter.group.position.copy(layout.carpenter);
  const messenger = makeMessenger(palette, ui);
  messenger.group.position.copy(layout.messenger);
  root.add(gate.group, elder.group, carpenter.group, messenger.group);

  const rows = spec.modulus ? 1 : (spec.testimonies?.length ?? 0) + 1;
  const board = buildBoard(root, layout, palette, spec.modulus ? labels.ruleTitle : labels.boardTitle, rows, ui);
  const figures = createFigures(root, palette, tween, ui, layout.gate, spec.villagers);
  const ropes = createRopes(root, palette, labels.clashMark, ui);
  const hover = makeMarker(palette.ink, 0.5);
  const select = makeMarker(palette.nila, 0.62);
  hover.visible = false;
  select.visible = false;
  root.add(hover, select);

  // Frame with every house standing, every plaque out and the longest queue and rope in place.
  forEach(houses, (h) => (h.body.visible = h.title.visible = true));
  forEach(carpenter.plaques, (p) => (p.visible = true));
  const longest = max([spec.gateCap ?? 0, spec.queue ?? spec.villagers.length, 1]) ?? 1;
  const span = (spec.plots - 1) * STEP;
  const reach = [
    layout.queue(longest - 1).setY(1.5 * ui),
    layout.queue(Math.max(0, longest - 2)).setY(1.5 * ui),
    at(0, 1.05, HEAD_Y + 0.5 + span * 0.13),
    layout.board.clone().setY(board.top + 0.5 * ui),
    layout.plot(0).setY(SIGN_Y + 0.25 * ui),
    layout.plot(spec.plots - 1).setY(SIGN_Y + 0.25 * ui),
  ];
  const box = screenBox(root, reach);
  forEach(houses, (h) => (h.body.visible = h.title.visible = false));
  forEach(carpenter.plaques, (p) => (p.visible = false));

  const tick = (elapsed: number) => {
    figures.tick(elapsed);
    ropes.tick(elapsed);
    messenger.flag.rotation.y = Math.sin(elapsed * 3) * 0.3;
    elder.elder.position.y = 0.14 + Math.max(0, Math.sin(elapsed * 1.8)) * 0.02;
  };

  return { layout, houses, figures, ropes, board, gate, elder, carpenter, messenger, hover, select, box, tick };
}

export type Scene = ReturnType<typeof buildScene>;
