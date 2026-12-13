import * as THREE from "three";
import { flatMap, map, max } from "lodash-es";
import { makeMarker } from "../engine";
import type { GamePalette, IsoStage } from "../engine";
import { buildBoard } from "./board";
import { makeInspector, makeMerchant, makeRejectPost, makeSpool } from "./fixtures";
import { screenBox } from "./frame";
import { createRibbons } from "./ribbons";
import { buildScenery, PIER } from "./scenery";
import { ANCHOR_Y, makeStall, type StallView } from "./stall";
import { arrow, fill } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Builds the whole diorama of one level and returns the handles the session
 * drives. The contract board stands at the far end of the front-left pier,
 * which the isometric view shows in the otherwise empty lower-left corner of
 * the screen, so it can be large; the inspector and the reject post share
 * the right quay. On portrait phones `layout.ts` rearranges the pieces.
 */

const INKS = (p: GamePalette) => [p.soga, p.nila, p.gold, p.sage, p.clay];

export function buildScene(stage: IsoStage, spec: Spec, labels: Labels) {
  const { palette, root } = stage;
  const [cols, rows] = spec.size;
  const inks = INKS(palette);
  const colors = new Map(map(spec.stalls, (s, i) => [s.id, inks[i % inks.length]] as const));
  const colorOf = (id: string) => colors.get(id) ?? palette.ink;

  const scenery = buildScenery(spec, palette);
  root.add(scenery.group);
  const stalls = new Map(
    map(spec.stalls, (s): [string, StallView] => {
      const view = makeStall(s, colorOf(s.id), palette);
      root.add(view.group);
      return [s.id, view];
    })
  );
  const pierX = (PIER.x0 + PIER.x1) / 2;
  const board = buildBoard(labels, palette, new THREE.Vector3(pierX, 0.04, PIER.z1 - 0.9));
  const merchant = makeMerchant(palette);
  merchant.group.position.set(PIER.x1 - 0.35, 0.04, rows + 0.9);

  // On the wharf, right of every stall on screen, so the signs never cover a stall.
  const inspector = makeInspector(labels.checkSign, palette);
  inspector.group.position.set(cols + 0.8, 0.04, -0.5);
  const most = max(map(spec.contracts, "budget")) ?? 1;
  const spool = makeSpool(most, palette);
  spool.group.position.set(cols + 1.1, 0.04, rows - 0.6);
  const reject = makeRejectPost(labels.rejectSign, palette);
  reject.group.position.set(cols + 1.8, 0.04, rows - 1.6);
  const hover = makeMarker(palette.ink, 0.5);
  hover.visible = false;
  root.add(board.group, merchant.group, inspector.group, spool.group, reject.group, hover);

  /** Set by the portrait layout, which moves the fixtures clear of the market itself. */
  const mode = { portrait: false };
  const ribbons = createRibbons(root, spec, palette, colorOf, (e) => fill(labels.bannedMark, { e: arrow(e) }), () => [
    ...flatMap([...stalls.values()], (s) => s.blockers()),
    ...(mode.portrait ? [] : [...inspector.blockers(), ...reject.blockers()]),
  ]);

  /** Room the highest ribbon arcs need. */
  const reach = flatMap(spec.stalls, (a) =>
    map(spec.stalls, (b) => {
      const len = Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]);
      return new THREE.Vector3((a.at[0] + b.at[0]) / 2, ANCHOR_Y + 0.5 + len * 0.12, (a.at[1] + b.at[1]) / 2);
    })
  );
  const stallGroups = () => map([...stalls.values()], "group");
  /** The stalls with their ribbons and tags, and the room the ribbons may take. */
  const marketBox = () => screenBox([...stallGroups(), ribbons.group], reach);
  /** Playable items and panels; the landscape diorama keeps its scenery in frame too. */
  const frameBox = (portrait: boolean) =>
    portrait
      ? screenBox([...stallGroups(), ribbons.group, board.group, inspector.group, reject.group], reach)
      : screenBox([scenery.group, ...stallGroups(), ribbons.group, board.group, merchant.group, inspector.group, spool.group, reject.group], reach);

  const tick = (dt: number, elapsed: number) => {
    [...stalls.values()].forEach((s, i) => s.tick(elapsed, i));
    ribbons.tick(dt);
    merchant.figure.position.y = Math.max(0, Math.sin(elapsed * 2.2)) * 0.03;
  };

  return { mode, scenery, stalls, board, inspector, spool, merchant, reject, hover, ribbons, colorOf, marketBox, frameBox, tick };
}

export type Scene = ReturnType<typeof buildScene>;
