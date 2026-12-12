import * as THREE from "three";
import { compact, includes, map, some, uniq } from "lodash-es";
import { makeFigure, makeMarker } from "../engine";
import type { IsoStage } from "../engine";
import { makeCrate } from "./crate";
import { buildPendapa, makeGong, signSprite } from "./hall";
import { BOARD, COURIER_HOME, GONG, GONG_SIGN_Y, TEXT, traySpot } from "./layout";
import { makeScribe, type ScribeView } from "./scribe";
import { makeGrandChest, makeStation, type FloorStation } from "./stations";
import { buildTiles, makeSlots } from "./tiles";
import { disposeSprite, makeTrayToken } from "./tokens";
import type { Coding, Labels, Spec, TaskKind } from "./types";

/** Builds the diorama of one level (only the stations its tasks use) and returns the handles the session animates. */

export const kindsOf = (spec: Spec): TaskKind[] => uniq(map(spec.tasks, "kind"));

const needsScribe = (spec: Spec, c: Coding) =>
  !!spec.archives[c] || some(spec.tasks, (t) => (t.kind === "pack" && t.to === c) || (t.kind === "unpack" && t.from === c));

export function buildScene(stage: IsoStage, spec: Spec, labels: Labels, ui: number) {
  const { root, palette } = stage;
  const kinds = kindsOf(spec);
  const has = (k: TaskKind) => includes(kinds, k);
  root.add(buildPendapa(palette));

  const scribes = new Map<Coding, ScribeView>(
    compact(map(["kiri", "kanan"] as Coding[], (c) => (needsScribe(spec, c) ? ([c, makeScribe(c, spec.archives[c], labels, palette, ui)] as const) : null)))
  );
  const floorIds: FloorStation[] = compact([has("sort") || has("judge") ? "tolak" : null, has("judge") ? "terima" : null, spec.bench ? "both" : null]);
  const floor = new Map(map(floorIds, (id) => [id, makeStation(id, labels, palette, ui)] as const));
  const tray = has("pack") || has("unpack") ? map(spec.objects, (o) => makeTrayToken(o, palette, ui)) : [];
  tray.forEach((t, i) => t.group.position.copy(traySpot(i, tray.length)));
  const crate = makeCrate(spec.objects, palette, ui);
  crate.hide();
  const argue = has("argue");
  const gong = argue ? makeGong(labels, palette, ui) : null;
  const slots = argue ? makeSlots(palette) : [];
  const tiles = buildTiles(argue ? (spec.tiles ?? []) : [], palette, ui);
  const grand = spec.grand ? makeGrandChest(labels, palette, ui) : null;
  const courier = makeFigure(palette.clay, palette.soga);
  courier.position.copy(COURIER_HOME);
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

  /** The order board: on the gate for courier work; on the gong (in place of its sign) for sentences. */
  const prompt = { sprite: null as THREE.Sprite | null };
  const setPrompt = (text: string, onGong: boolean) => {
    if (prompt.sprite) {
      prompt.sprite.removeFromParent();
      disposeSprite(prompt.sprite);
    }
    const s = signSprite(text, palette, onGong ? palette.nila : palette.paper, onGong ? palette.paper : palette.ink, TEXT.sign * ui);
    s.position.copy(onGong ? GONG.clone().setY(GONG_SIGN_Y) : BOARD);
    root.add(s);
    prompt.sprite = s;
    if (gong) gong.sign.visible = !onGong;
  };

  /** What the camera must keep in view (scenery such as pillars, trees and the gate may be cropped). */
  const framed = (): THREE.Object3D[] =>
    compact([...map([...scribes.values()], "group"), ...floor.values(), ...map(tray, "group"), crate.group, gong?.group, grand?.group, ...slots, ...map([...tiles.values()], "group"), courier]);

  const tick = (dt: number, elapsed: number) => {
    gong?.tick(dt);
    scribes.forEach((s) => s.bob(elapsed));
    tray.forEach((t, i) => (t.token.group.position.y = 0.09 + Math.max(0, Math.sin(elapsed * 2 + i * 1.3)) * 0.04));
    if (grand) grand.lid.rotation.x = -0.6 + Math.sin(elapsed * 1.5) * 0.08;
  };

  return { scribes, floor, tray, crate, gong, slots, tiles, grand, courier, hover, holding, setPrompt, framed, tick };
}

export type SceneHandles = ReturnType<typeof buildScene>;
