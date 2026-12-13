import * as THREE from "three";
import { compact, includes, map, some, uniq } from "lodash-es";
import { makeFigure, makeMarker } from "../engine";
import type { IsoStage } from "../engine";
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
import type { Coding, Labels, Spec, TaskKind } from "./types";

/**
 * Builds the diorama of one level (only the stations its tasks use) and returns the handles the session animates.
 * `relayout` switches between the wide band and the stacked portrait rows; `spots` always holds the current places.
 */

export const kindsOf = (spec: Spec): TaskKind[] => uniq(map(spec.tasks, "kind"));

const needsScribe = (spec: Spec, c: Coding) =>
  !!spec.archives[c] || some(spec.tasks, (t) => (t.kind === "pack" && t.to === c) || (t.kind === "unpack" && t.from === c));

export function buildScene(stage: IsoStage, spec: Spec, labels: Labels, portrait: boolean) {
  const { root, palette } = stage;
  const kinds = kindsOf(spec);
  const has = (k: TaskKind) => includes(kinds, k);
  const spots: Spots = { ...WIDE };
  const mode = { spots, ui: 1 };
  const hall = buildPendapa(palette);
  root.add(hall.group);

  const scribes = new Map<Coding, ScribeView>(
    compact(map(["kiri", "kanan"] as Coding[], (c) => (needsScribe(spec, c) ? ([c, makeScribe(c, spec.archives[c], labels, palette)] as const) : null)))
  );
  const floorIds: FloorStation[] = compact([has("sort") || has("judge") ? "tolak" : null, has("judge") ? "terima" : null, spec.bench ? "both" : null]);
  const floor = new Map(map(floorIds, (id) => [id, makeStation(id, labels, palette)] as const));
  const tray = has("pack") || has("unpack") ? map(spec.objects, (o) => makeTrayToken(o, palette)) : [];
  const crate = makeCrate(spec.objects, palette, mode);
  crate.hide();
  const argue = has("argue");
  const gong = argue ? makeGong(labels, palette) : null;
  const slots = argue ? makeSlots(palette) : [];
  const tiles = buildTiles(argue ? (spec.tiles ?? []) : [], palette);
  const grand = spec.grand ? makeGrandChest(labels, palette) : null;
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
  const relayout = (tall: boolean) => {
    mode.ui = tall ? PORTRAIT_UI : 1;
    Object.assign(spots, tall ? portraitSpots(spec, mode.ui) : wideSpots(spec));
    arrange({ hall, scribes, floor, tray, crate, gong, grand, slots, tiles, courier }, spots, mode.ui);
    restyle(root, mode.ui);
    prompt.redo();
  };
  relayout(portrait);

  /** What the camera must keep in view (scenery such as pillars, trees and the gate may be cropped). */
  const framed = (): THREE.Object3D[] =>
    compact([...map([...scribes.values()], "group"), ...floor.values(), ...map(tray, "group"), crate.group, gong?.group, grand?.group, ...slots, ...map([...tiles.values()], "group"), courier]);

  /** Screen box to frame for the current layout (the crate counted at full size, every order's plate counted). */
  const frameBounds = () => {
    const scale = crate.group.scale.x;
    crate.group.scale.setScalar(1);
    const room = spots.portrait ? prompt.room(map(spec.tasks, (t) => promptOf(spec, t, labels))) : FRAME_ROOM;
    const b = screenBounds(framed(), room);
    crate.group.scale.setScalar(scale);
    return b;
  };

  const tick = (dt: number, elapsed: number) => {
    gong?.tick(dt);
    scribes.forEach((s) => s.bob(elapsed));
    tray.forEach((t, i) => (t.token.group.position.y = 0.09 + Math.max(0, Math.sin(elapsed * 2 + i * 1.3)) * 0.04));
    if (grand) grand.lid.rotation.x = -0.6 + Math.sin(elapsed * 1.5) * 0.08;
  };

  /** World height of the crate's small print at its wide size; portrait tablets stop zooming on it. */
  const finestText = () => TEXT.tiny * mode.ui;

  return { scribes, floor, tray, crate, gong, slots, tiles, grand, courier, hover, holding, spots, setPrompt: prompt.set, relayout, frameBounds, finestText, tick };
}

export type SceneHandles = ReturnType<typeof buildScene>;
