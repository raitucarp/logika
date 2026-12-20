import * as THREE from "three";
import { flatMap, map, max } from "lodash-es";
import { makeMarker } from "../engine";
import type { GamePalette, IsometricStage } from "../engine";
import { buildBoard } from "./board";
import { makeInspector, makeMerchant, makeRejectPost, makeSpool } from "./fixtures";
import { screenBox } from "./frame";
import { createRibbons } from "./ribbons";
import { buildScenery, PIER } from "./scenery";
import { ANCHOR_Y, makeStall, type StallView } from "./stall";
import { arrow, fill } from "./text";
import type { Labels, Specification, StallSpecification, Edge } from "./types";

/**
 * Builds the whole diorama of one level and returns the handles the session
 * drives. The contract board stands at the far end of the front-left pier,
 * which the isometric view shows in the otherwise empty lower-left corner of
 * the screen, so it can be large; the inspector and the reject post share
 * the right quay. On portrait phones `layout.ts` rearranges the pieces.
 */

const INKS = ({ soga, nila, gold, sage, clay }: GamePalette) => [soga, nila, gold, sage, clay];

export function buildScene(stage: IsometricStage, specification: Specification, labels: Labels) {
  const { checkSign, rejectSign, bannedMark } = labels;
  const { size, contracts } = specification;
  const { palette, root } = stage;
  const [columns, rows] = size;
  const inks = INKS(palette);
  const pairStallWithColor = ({ id }: StallSpecification, index: number) => [id, inks[index % inks.length]] as const;
  const colors = new Map(map(specification.stalls, pairStallWithColor));
  const colorOf = (id: string) => colors.get(id) ?? palette.ink;

  const scenery = buildScenery(specification, palette);
  root.add(scenery.group);
  const buildStallEntry = (stall: StallSpecification): [string, StallView] => {
    const { id } = stall;
    const view = makeStall(stall, colorOf(id), palette);
    root.add(view.group);
    return [id, view];
  };
  const stalls = new Map(map(specification.stalls, buildStallEntry));
  const pierX = (PIER.x0 + PIER.x1) / 2;
  const board = buildBoard(labels, palette, new THREE.Vector3(pierX, 0.04, PIER.z1 - 0.9));
  const merchant = makeMerchant(palette);
  merchant.group.position.set(PIER.x1 - 0.35, 0.04, rows + 0.9);

  // On the wharf, right of every stall on screen, so the signs never cover a stall.
  const inspector = makeInspector(checkSign, palette);
  inspector.group.position.set(columns + 0.8, 0.04, -0.5);
  const most = max(map(contracts, "budget")) ?? 1;
  const spool = makeSpool(most, palette);
  spool.group.position.set(columns + 1.1, 0.04, rows - 0.6);
  const reject = makeRejectPost(rejectSign, palette);
  reject.group.position.set(columns + 1.8, 0.04, rows - 1.6);
  const hover = makeMarker(palette.ink, 0.5);
  hover.visible = false;
  root.add(board.group, merchant.group, inspector.group, spool.group, reject.group, hover);

  /** Set by the portrait layout, which moves the fixtures clear of the market itself. */
  const mode = { isPortrait: false };
  const writeBannedMark = (edge: Edge) => fill(bannedMark, { e: arrow(edge) });
  const listBlockers = () => {
    const readStallBlockers = ({ blockers }: StallView) => blockers();
    return [
      ...flatMap([...stalls.values()], readStallBlockers),
      ...(mode.isPortrait ? [] : [...inspector.blockers(), ...reject.blockers()]),
    ];
  };
  const ribbons = createRibbons(root, specification, palette, colorOf, writeBannedMark, listBlockers);
  const listArcPeaks = ({ at }: StallSpecification) => {
    const createArcPeak = (stallSpecification: StallSpecification) => {
      const length = Math.hypot(at[0] - stallSpecification.at[0], at[1] - stallSpecification.at[1]);
      return new THREE.Vector3(
        (at[0] + stallSpecification.at[0]) / 2,
        ANCHOR_Y + 0.5 + length * 0.12,
        (at[1] + stallSpecification.at[1]) / 2
      );
    };
    return map(specification.stalls, createArcPeak);
  };

  /** Room the highest ribbon arcs need. */
  const reach = flatMap(specification.stalls, listArcPeaks);
  const stallGroups = () => map([...stalls.values()], "group");
  /** The stalls with their ribbons and tags, and the room the ribbons may take. */
  const marketBox = () => screenBox([...stallGroups(), ribbons.group], reach);
  /** Playable items and panels; the landscape diorama keeps its scenery in frame too. */
  const frameBox = (isPortrait: boolean) =>
    isPortrait
      ? screenBox([...stallGroups(), ribbons.group, board.group, inspector.group, reject.group], reach)
      : screenBox(
          [
            scenery.group,
            ...stallGroups(),
            ribbons.group,
            board.group,
            merchant.group,
            inspector.group,
            spool.group,
            reject.group,
          ],
          reach
        );

  const tick = (deltaSeconds: number, elapsed: number) => {
    const tickStall = ({ tick }: StallView, index: number) => tick(elapsed, index);
    [...stalls.values()].forEach(tickStall);
    ribbons.tick(deltaSeconds);
    merchant.figure.position.y = Math.max(0, Math.sin(elapsed * 2.2)) * 0.03;
  };

  return {
    mode,
    scenery,
    stalls,
    board,
    inspector,
    spool,
    merchant,
    reject,
    hover,
    ribbons,
    colorOf,
    marketBox,
    frameBox,
    tick,
  };
}

export type Scene = ReturnType<typeof buildScene>;
