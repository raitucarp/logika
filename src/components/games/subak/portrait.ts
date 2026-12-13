import * as THREE from "three";
import { flatMap, forEach, map, max, reduce, sumBy } from "lodash-es";
import { allTiles } from "./rules";
import { boxOf, fromScreen, screenPoints, spriteRect, type ScreenBox } from "./frame";
import { PORTRAIT_TEXT, spriteItem, type PanelItem } from "./legend";
import { BANK_TOP } from "./terrain";
import type { SceneHandles } from "./scene";
import type { Spec } from "./types";

/**
 * Wide and portrait arrangements of one level. Wide screens keep the classic
 * diorama. Portrait screens swap the plot tags for numbered badges, grow the
 * spring names, and hang a panel under the terraces: the legend and the
 * disjointness signs on the left, the kentongan on the right.
 */

const ITEM_GAP = 0.18;
const LINE_GAP = 0.14;
const PANEL_GAP = 0.3;
/** Height of a lifted spring's name above its tile (lift + bob + tag offset). */
const HELD_TAG = 0.46 + 1.0;
const TRAY_TAG = 1.0;

interface Home {
  scale: THREE.Vector3;
  position: THREE.Vector3;
}

/** Greedy lines of items no wider than `width` (a lone item may be wider). */
const lines = (items: PanelItem[], width: number) =>
  reduce(
    items,
    (acc: PanelItem[][], item) => {
      const last = acc[acc.length - 1];
      const used = last ? sumBy(last, "w") + ITEM_GAP * last.length : Infinity;
      return last && used + item.w <= width ? [...acc.slice(0, -1), [...last, item]] : [...acc, [item]];
    },
    []
  );

export function createLayout(spec: Spec, scene: SceneHandles) {
  const { terrain, crops, shrines, button, signs, legend } = scene;
  const tags = [...map([...shrines.values()], "tag"), button.tag, ...signs];
  const homes = new Map<THREE.Object3D, Home>(
    map([...tags, button.group], (o) => [o, { scale: o.scale.clone(), position: o.position.clone() }])
  );
  const restore = (o: THREE.Object3D, grow = 1) => {
    const home = homes.get(o);
    if (!home) return;
    o.scale.copy(home.scale).multiplyScalar(grow);
    o.position.copy(home.position);
  };

  /** Terraces, plots, tray and every spot a spring name can take (lifted over any tile included). */
  const boardBox = () => {
    const tagW = max(map([...shrines.values()], (s) => s.tag.scale.x)) ?? 0;
    const held = flatMap(allTiles(spec), (t) => spriteRect(new THREE.Vector3(t[0], terrain.topY(t) + HELD_TAG, t[1]), tagW, PORTRAIT_TEXT));
    const tray = flatMap(scene.waiting, (s) => spriteRect(scene.traySlot(s.id).add(new THREE.Vector3(0, TRAY_TAG, 0)), tagW, PORTRAIT_TEXT));
    const plots = flatMap([...crops.values()], (c) => [c.group, c.badge]);
    return boxOf([...screenPoints([...terrain.tiles, ...plots, ...scene.pedestals]), ...held, ...tray]);
  };

  /** Lays the panel out under `board`; returns the box of board and panel together. */
  const hangPanel = (board: ScreenBox): ScreenBox => {
    const items = [...legend.items, ...map(signs, (s) => spriteItem([s]))];
    const top = board.sy0 - PANEL_GAP;
    const kentongan = boxOf(screenPoints([button.group]));
    const full = board.sx1 - board.sx0;
    const side = kentongan.sx1 - kentongan.sx0 + ITEM_GAP;
    const beside = (max(map(items, "w")) ?? 0) <= full - side;
    const rows = lines(items, beside ? full - side : full);
    const pitch = PORTRAIT_TEXT + LINE_GAP;
    forEach(rows, (row, i) =>
      reduce(
        row,
        (sx, item) => {
          item.place(sx, top - i * pitch, BANK_TOP);
          return sx + item.w + ITEM_GAP;
        },
        board.sx0
      )
    );
    const rowsBottom = top - rows.length * pitch + LINE_GAP;
    const buttonTop = beside ? top : rowsBottom - LINE_GAP;
    button.group.position.add(fromScreen(board.sx1 - kentongan.sx1, buttonTop - kentongan.sy1, 0));
    return { ...board, sy0: Math.min(rowsBottom, buttonTop - (kentongan.sy1 - kentongan.sy0)) };
  };

  /** Switches the arrangement; returns the screen box the camera should frame on portrait. */
  const apply = (portrait: boolean): ScreenBox => {
    crops.forEach((c) => {
      c.label.visible = !portrait;
      c.badge.visible = portrait;
    });
    legend.group.visible = portrait;
    forEach(tags, (s) => restore(s, portrait ? PORTRAIT_TEXT / (homes.get(s)?.scale.y ?? PORTRAIT_TEXT) : 1));
    restore(button.group);
    // Signs drawn over the terraces in the panel must not hide behind them.
    forEach(signs, (s) => {
      s.material.depthTest = !portrait;
      s.renderOrder = portrait ? 6 : 5;
    });
    return portrait ? hangPanel(boardBox()) : boxOf([]);
  };

  return { apply };
}
