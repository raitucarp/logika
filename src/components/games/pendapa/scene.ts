import * as THREE from "three";
import { compact, includes, map } from "lodash-es";
import { makeFigure, makeMarker } from "../engine";
import type { IsometricStage } from "../engine";
import { arrange } from "./arrange";
import { makeCrate } from "./crate";
import { FRAME_ROOM, screenBounds } from "./frame";
import { buildPendapa, makeGong } from "./hall";
import { PORTRAIT_UI, TEXT, WIDE, wideSpots, type Spots } from "./layout";
import { portraitSpots } from "./portrait";
import { createPrompt } from "./prompt";
import { makeScribe, type ScribeView } from "./scribe";
import { restyle } from "./signs";
import { makeGrandChest, makeStation, type FloorStation } from "./stations";
import { promptOf } from "./text";
import { buildTiles, makeSlots } from "./tiles";
import { makeTrayToken } from "./tokens";
import { CODINGS, type Coding, type Labels, type Specification, type TaskKind } from "./types";
import type { ObjectSpecification, TaskSpecification } from "./types";
import { kindsOf, needsScribe, TrayToken } from "./scribe-needs";

export function buildScene(stage: IsometricStage, specification: Specification, labels: Labels, isPortrait: boolean) {
  const { archives, bench, objects, tasks } = specification;
  const { root, palette } = stage;
  const kinds = kindsOf(specification);
  const has = (taskKind: TaskKind) => includes(kinds, taskKind);
  const spots: Spots = { ...WIDE };
  const mode = { spots, ui: 1 };
  const hall = buildPendapa(palette);
  root.add(hall.group);
  const buildScribeEntry = (coding: Coding) =>
    needsScribe(specification, coding)
      ? ([coding, makeScribe(coding, archives[coding], labels, palette)] as const)
      : null;

  const scribes = new Map<Coding, ScribeView>(compact(map(CODINGS, buildScribeEntry)));
  const floorIds: FloorStation[] = compact([
    has("sort") || has("judge") ? "tolak" : null,
    has("judge") ? "terima" : null,
    bench ? "both" : null,
  ]);
  const buildStationEntry = (id: FloorStation) => [id, makeStation(id, labels, palette)] as const;
  const floor = new Map(map(floorIds, buildStationEntry));
  const createTrayToken = (object: ObjectSpecification) => makeTrayToken(object, palette);
  const tray = has("pack") || has("unpack") ? map(objects, createTrayToken) : [];
  const crate = makeCrate(objects, palette, mode);
  crate.hide();
  const shouldArgue = has("argue");
  const gong = shouldArgue ? makeGong(labels, palette) : null;
  const slots = shouldArgue ? makeSlots(palette) : [];
  const tiles = buildTiles(shouldArgue ? (specification.tiles ?? []) : [], palette);
  const grand = specification.grand ? makeGrandChest(labels, palette) : null;
  const courier = makeFigure(palette.clay, palette.soga);
  const hover = makeMarker(palette.ink, 0.62);
  hover.visible = false;
  const holding = makeMarker(palette.gold, 0.58);
  holding.visible = false;

  root.add(
    ...map([...scribes.values()], "group"),
    ...floor.values(),
    ...map(tray, "group"),
    crate.group,
    ...compact([gong?.group, grand?.group]),
    ...slots,
    ...map([...tiles.values()], "group"),
    courier,
    hover,
    holding
  );

  /** The order board: on the gate for courier work; on the gong (in place of its sign) for sentences; portrait: a plate on top. */
  const prompt = createPrompt(root, palette, mode, gong?.sign ?? null);

  /** Lays the diorama out for a wide or a portrait canvas, with text sized to match. */
  const relayout = (isTall: boolean) => {
    mode.ui = isTall ? PORTRAIT_UI : 1;
    Object.assign(spots, isTall ? portraitSpots(specification, mode.ui) : wideSpots(specification));
    arrange({ hall, scribes, floor, tray, crate, gong, grand, slots, tiles, courier }, spots, mode.ui);
    restyle(root, mode.ui);
    prompt.redo();
  };
  relayout(isPortrait);

  /** What the camera must keep in view (scenery such as pillars, trees and the gate may be cropped). */
  const framed = (): THREE.Object3D[] =>
    compact([
      ...map([...scribes.values()], "group"),
      ...floor.values(),
      ...map(tray, "group"),
      crate.group,
      gong?.group,
      grand?.group,
      ...slots,
      ...map([...tiles.values()], "group"),
      courier,
    ]);

  /** Screen box to frame for the current layout (the crate counted at full size, every order's plate counted). */
  const frameBounds = () => {
    const scale = crate.group.scale.x;
    crate.group.scale.setScalar(1);
    const readPrompt = (task: TaskSpecification) => promptOf(specification, task, labels);
    const room = spots.isPortrait ? prompt.room(map(tasks, readPrompt)) : FRAME_ROOM;
    const bounds = screenBounds(framed(), room);
    crate.group.scale.setScalar(scale);
    return bounds;
  };

  const tick = (deltaSeconds: number, elapsed: number) => {
    gong?.tick(deltaSeconds);
    const bobScribe = ({ bob }: ScribeView) => bob(elapsed);
    scribes.forEach(bobScribe);
    const setPositionY = ({ token }: TrayToken, index: number) =>
      (token.group.position.y = 0.09 + Math.max(0, Math.sin(elapsed * 2 + index * 1.3)) * 0.04);
    tray.forEach(setPositionY);
    if (grand) grand.lid.rotation.x = -0.6 + Math.sin(elapsed * 1.5) * 0.08;
  };

  /** World height of the crate's small print at its wide size; portrait tablets stop zooming on it. */
  const finestText = () => TEXT.tiny * mode.ui;

  return {
    scribes,
    floor,
    tray,
    crate,
    gong,
    slots,
    tiles,
    grand,
    courier,
    hover,
    holding,
    spots,
    setPrompt: prompt.set,
    relayout,
    frameBounds,
    finestText,
    tick,
  };
}

export type SceneHandles = ReturnType<typeof buildScene>;
