import * as THREE from "three";
import { flatMap, fromPairs, map, max, min, some, sortBy } from "lodash-es";
import { allAddresses } from "./plan";
import { addressPos, ROOT_Y, TEXT } from "./layout";
import { addrLabel, idOf } from "./rules-address";
import { BUD, name0Of, panelTall, rectAt, stepOf, SX, SZ, tallClimb, tallPanel, tallTray, type Rect } from "./tall-parts";
import { clash, familyRows, rowsOf, type Node } from "./tall-tree";
import { labelW, smallestScale } from "./tiers";
import { shortNames } from "./text";
import { depthOf, leavesOf, sortedNames, treeOf } from "./tree";
import type { Plan, ScreenBox } from "./look";
import type { Labels, Spec } from "./types";

/**
 * The tall (portrait) arrangement of a level: the banyan on top with its
 * crowded name rows stacked in tiers, the seed tray in short rows in front
 * of the soil, and a wide, short papan in front of everything, so the whole
 * diorama is a narrow column that fills a phone's width.
 */

export interface TallOpts {
  /** Text scale. */
  u: number;
  /** Most label tiers per knot row. */
  tiers: number;
  /** Seed columns in the tray. */
  per: number;
  /** A papan wide enough for two buttons side by side. */
  wide: boolean;
  /** Bonar's children alternate heights, so their columns can be narrow. */
  stagger: boolean;
  /** Wide canvases: the papan stands right of the banyan (full names); tall ones: in front of the tray (short names). */
  side: boolean;
}

const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

export function tallPlan(spec: Spec, labels: Labels, o: TallOpts): Plan & { rects: Rect[]; clean: boolean; score: { px: number; k: number } } {
  const lh = TEXT.knot * o.u;
  const step = stepOf(lh);
  const tree = spec.knots ? treeOf(spec.knots) : null;
  const sp = spec.sprout;
  const base = sp?.base ?? "binary";
  const tagged = some(spec.tasks ?? [], { kind: "branches" }) && tree ? leavesOf(tree) : [];
  const short = tree && !o.side ? shortNames(tree, labels.honorifics) : {};
  const shown = (id: string, text: string) => short[id] ?? text;
  const shortTree = tree ? { ...tree, label: { ...tree.label, ...short } } : null;
  const packed = shortTree ? familyRows(shortTree, lh, o.tiers, []) : null;
  const nodes: Node[] = tree
    ? map(tree.ids, (id) => ({ id, col: packed?.x[id] ?? 0, depth: depthOf(tree, id), text: shown(id, tree.label[id] ?? id) }))
    : map(sp ? allAddresses(base, sp.depth) : [], (a) => ({ id: idOf(a), col: addressPos(base, a).x, depth: a.length, text: addrLabel(base, a) }));
  const r = packed ? { s: 1, tiers: packed.tiers } : rowsOf(nodes, lh, o.tiers);
  const nameY = (id: string) => name0Of(lh, tagged.length ? Math.max(BUD, (TEXT.tag * o.u) / 2) : BUD) + (r.tiers[id] ?? 0) * step;
  /** A branch number sits on its leaf's bud (tall papan rows have no room for "cabang n" tags). */
  const tagW = labelW("9", TEXT.tag * o.u);

  /** Knot geometry for a row height dy, and its screen rects (names, buds, tags, "…"). */
  const geo = (dy: number) => {
    const at = (col: number, depth: number) => v(col * r.s, ROOT_Y + depth * dy);
    const addrAt = (a: string) => at(addressPos(base, a).x, a.length);
    const dotAt = (a: string, side: boolean) => {
      if (!side) return addrAt(a).add(v(0, nameY(idOf(a)) + step));
      const [p2, p3] = [addrAt(`${a}2`), addrAt(`${a}3`)];
      return v(p3.x + (p3.x - p2.x) / 2, p3.y - (BUD + 0.05 + lh / 2) / SX);
    };
    const rects = flatMap(nodes, (n) => {
      const p = at(n.col, n.depth);
      const a = n.id.slice(1);
      const bud = tagged.includes(n.id) ? rectAt(p.x, SX * p.y, tagW, TEXT.tag * o.u, "tag") : rectAt(p.x, SX * p.y, 2 * BUD, 2 * BUD, "bud", false);
      const up = !tree && base === "binary" && a.length === sp?.depth ? [dotAt(a, false)] : [];
      const side = !tree && base === "nat" && a.length < (sp?.depth ?? 0) ? [dotAt(a, true)] : [];
      const dots = map([...up, ...side], (d) => rectAt(d.x, SX * d.y, labelW("…", lh), lh, "dot"));
      return [rectAt(p.x, SX * (p.y + nameY(n.id)), labelW(n.text, lh), lh, "name"), bud, ...dots];
    });
    return { at, addrAt, dotAt, rects };
  };
  const lo = (2 * BUD + 0.06) / SX;
  const dy = nodes.length === 0 || !clash(geo(lo).rects) ? lo : smallestScale(lo, 4, (d) => !clash(geo(d).rects));
  const g = geo(dy);
  const pos = tree ? fromPairs(map(nodes, (n) => [n.id, g.at(n.col, n.depth)])) : {};
  const rootX = tree ? (pos[sortBy(tree.ids, (id) => pos[id].y)[0]]?.x ?? 0) : 0;
  const signW = labelW(labels.soilSign, TEXT.tag * o.u);
  const signAt = v(-(0.75 + signW / 2), 0.3, 0.2);
  const soil = [rectAt(rootX, -0.1, 1.4, 0.6, "mound", false), ...(spec.grow ? [rectAt(rootX + signAt.x, SX * 0.3 - SZ * 0.2, signW, TEXT.tag * o.u, "sign")] : [])];
  const climb = tallClimb(spec, labels, lh, o.stagger);
  const play = [...g.rects, ...soil, ...(spec.climb ? climb.rects : [])];
  const cx = ((min(map(play, "x0")) ?? 0) + (max(map(play, "x1")) ?? 0)) / 2;
  const floor = min(map(play, "y0")) ?? 0;
  const names = tree && spec.grow ? map(sortedNames(tree, tree.ids), (id) => shown(id, tree.label[id] ?? id)) : [];
  const tray = tallTray(names, lh, Math.min(o.per, Math.max(1, names.length)), cx, floor);
  const panel = tallPanel(spec, o.wide);
  const height = panelTall(panel, o.u);
  const front = names.length ? tray.bottom : floor;
  const zp = o.side ? 0 : (height - front + 0.12) / SZ;
  const px = o.side ? (max(map(play, "x1")) ?? 0) + 0.35 + (panel.w * o.u) / 2 : cx;
  const rects = [...play, ...(names.length ? tray.rects : []), rectAt(px, -SZ * zp + height / 2, panel.w * o.u, height, "panel", false)];
  const box: ScreenBox = { sx0: min(map(rects, "x0")) ?? -3, sx1: max(map(rects, "x1")) ?? 3, sy0: min(map(rects, "y0")) ?? -3, sy1: max(map(rects, "y1")) ?? 3 };
  return {
    ui: o.u,
    step,
    tree,
    pos,
    addrAt: g.addrAt,
    dotAt: g.dotAt,
    nameY,
    shown,
    ghostY: nameY,
    tagY: () => 0,
    signAt,
    tray: tray.look,
    climb: climb.look,
    panel,
    panelAt: v(px, 0, zp),
    roster: panel.lines,
    scenery: { x0: box.sx0 - 0.6, x1: box.sx1 + 0.6, z1: o.side ? 0.7 - front / SZ : zp + 0.7, front: false },
    box,
    rects,
    clean: !clash(rects.filter((x) => !climb.rects.includes(x)), 0) && !(spec.climb && clash([...climb.rects, ...rects.slice(-1)], 0)),
    score: { px: 0, k: 0 },
  };
}
