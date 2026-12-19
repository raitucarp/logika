import { forEach } from "lodash-es";
import { makeMarker } from "../engine";
import type { IsoStage, Tweener } from "../engine";
import { buildBoard } from "./board";
import { makeCarpenter } from "./carpenter";
import { createFigures } from "./figures";
import { makeElder, makeGate, makeMessenger, shrinkProps } from "./fixtures";
import { screenBox, unionBox } from "./frame";
import { buildHouses } from "./house";
import { makePhoneLayout } from "./portrait";
import { createRopes } from "./ropes";
import { buildScenery } from "./scenery";
import { SIZE, textWidth, txt } from "./sprites";
import { isAudit } from "./state";
import type { Labels, Spec } from "./types";
import { makeWideLayout } from "./wide";
import { addAll } from "@/lib/three-add";

/**
 * In-world text scale (signs against props) of the two arrangements; the
 * framing then sizes the whole composition to the canvas.
 */
const PHONE_UI = 1.8;
const WIDE_UI = 1.4;

/** Builds the whole village of one level (wide or portrait arrangement) and returns the handles the session drives. */
export function buildScene(stage: IsoStage, spec: Spec, labels: Labels, tween: Tweener, isPortrait: boolean) {
  const { gateSign, approveSign, checkSign, roofSign, ruleTitle, boardTitle } = labels;
  const { villagers, declare, modulus } = spec;
  const { palette, root } = stage;
  const ui = isPortrait ? PHONE_UI : WIDE_UI;
  const layout = (isPortrait ? makePhoneLayout : makeWideLayout)(spec, labels, ui, textWidth);
  // The scenery is backdrop only: it may be cropped and never sets the framing.
  const scenery = buildScenery(layout, palette);
  scenery.userData.noFrame = true;
  root.add(scenery);
  const houses = buildHouses(layout, palette, tween, ui);
  forEach(houses, ({ group }) => root.add(group));

  const gate = makeGate(gateSign, palette, ui, layout.tags.gate);
  gate.group.position.copy(layout.gate);
  const elder = makeElder(isAudit(spec) ? approveSign : checkSign, palette, ui, layout.tags.elder);
  elder.group.position.copy(layout.elder);
  const choices = Math.min(villagers.length, 6);
  const place = { tagY: layout.tags.roof, plaque: layout.plaque };
  const carpenter = makeCarpenter(palette, Math.max(spec.roofs, declare ? choices : 0), declare ? choices : 0, roofSign, ui, place);
  carpenter.group.position.copy(layout.carpenter);
  const messenger = makeMessenger(palette, ui, layout.tags.news);
  messenger.group.position.copy(layout.messenger);
  const fixtures = [gate.group, elder.group, carpenter.group, messenger.group];
  forEach(fixtures, (fixture) => shrinkProps(fixture, layout.props));
  addAll(root, ...fixtures);

  const board = buildBoard(root, layout, palette, modulus ? ruleTitle : boardTitle, ui);
  const figures = createFigures(root, palette, tween, ui, layout.gate, villagers);
  const ropes = createRopes(root, palette);
  const hover = makeMarker(palette.ink, 0.5);
  const select = makeMarker(palette.nila, 0.62);
  hover.visible = false;
  select.visible = false;
  root.add(hover, select);

  // Frame the whole composition (it holds every tag the yards and the queue can show) with every house and plaque out.
  forEach(houses, ({ body, title }) => (body.visible = title.visible = true));
  forEach(carpenter.plaques, (plaque) => (plaque.visible = true));
  const box = unionBox(screenBox(root, [], true), layout.box);
  forEach(houses, ({ body, title }) => (body.visible = title.visible = false));
  forEach(carpenter.plaques, (plaque) => (plaque.visible = false));

  const tick = (elapsed: number) => {
    figures.tick(elapsed);
    ropes.tick(elapsed);
    messenger.flag.rotation.y = Math.sin(elapsed * 3) * 0.3;
    elder.elder.position.y = 0.14 + Math.max(0, Math.sin(elapsed * 1.8)) * 0.02;
  };

  return { layout, houses, figures, ropes, board, gate, elder, carpenter, messenger, hover, select, box, nameH: txt(SIZE.name, ui), tick };
}

export type Scene = ReturnType<typeof buildScene>;
