import { clamp, every, find, map, max, range, some, sum } from "lodash-es";
import { portraitView } from "./frame";
import { CARD_SCALE, FLOOR, type Extents, type Spot } from "./layout";

/**
 * The portrait (phone) arrangement of the workshop, top to bottom: the
 * order card (its title over the small board, the wanted threads beside it),
 * the bench sign row, the enlarged workbench, then the stations in one row
 * (or two: tools, then the rack and the counter buttons, Urai behind Antar). Site-local x runs across
 * the screen; a point at height y and depth z shows at sy = SY·y − SZ·z.
 */

export const SY = Math.sqrt(2 / 3);
export const SZ = 1 / Math.sqrt(3);
/** CSS px per unit of label size: a 0.28 label (the smallest) gets 0.28 · 66 · ⅔ ≈ 12.3 px glyphs on phones, ≈ 14.9 px on tablets. */
export const textPx = (w: number) => (w < 500 ? 66 : 80);
const BENCH_SCALE = 1.35;
const GAP = 0.16;
const ITEM_GAP = 0.14;
const COL_GAP = 0.3;

/** Widths of the level's signs at text scale 1 (largest over its orders; `full`: a tool sign in one line). */
export interface Dims {
  title: number;
  who: number;
  what: number;
  col: number;
  colLines: number;
  tool: number;
  full: number;
  rack: number;
  urai: number;
  antar: number;
  spools: number;
}

export type ItemKind = "rack" | "tool" | "urai" | "antar" | "buttons";

/** Depth z at which a point of height y shows at screen height sy. */
export const zAt = (y: number, sy: number) => (SY * y - sy) / SZ;

/** Screen height (relative to the piece's base) of the top of its sign stack and of its front foot. */
const reach = (kind: ItemKind, k: number) =>
  kind === "tool"
    ? { top: SY * 0.3 + 0.62 * k, foot: -SZ * 0.36 - 0.05 }
    : kind === "rack"
      ? { top: SY * 1.06 + 0.5 * k, foot: -SZ * 0.4 }
      : kind !== "buttons"
        ? { top: SY * 0.62 + 0.3 * k, foot: -SZ * 0.34 - 0.05 }
        : { top: SY * 0.62 + 0.3 * k + (SZ * buttonGap(k)) / 2, foot: -SZ * 0.34 - 0.05 - (SZ * buttonGap(k)) / 2 };

/** Depth between Urai (behind) and Antar (in front) so the sign of Antar clears the chest of Urai. */
const buttonGap = (k: number) => (0.76 + 0.3 * k) / SZ;

/** The plan for text scale `k` when a row or title may span `room` screen units. */
export function portraitPlan(ext: Extents, dims: Dims, tools: number, k: number, room: number) {
  const sb = BENCH_SCALE;
  const spoolDx = Math.max(0.9, 0.55 * k);
  const benchW = ext.w * sb + 0.22;
  const benchD = ext.d * sb + 0.22;
  const benchTop = -SY * 0.18 + (SZ * benchD) / 2 + 0.1 + 0.17 * k;
  const benchFoot = -SY * 0.3 - (SZ * benchD) / 2 - 0.05;

  const signSy = benchTop + GAP + 0.16 * k;

  // Order card: small board on its table, the wanted threads in a column beside it, the title above.
  const tableW = ext.w * CARD_SCALE + 0.4;
  const tableD = ext.d * CARD_SCALE + 0.4;
  const colW = dims.col * k;
  const bodyW = tableW + COL_GAP + colW;
  const cardX = -bodyW / 2 + tableW / 2;
  const footRel = -SZ * (tableD / 2) - 0.06;
  const topRel = SY * 1.06 + SZ * (ext.d * CARD_SCALE * 0.36 + 0.3) + 0.14 * k;
  const step = 0.36 * k;
  const colH = (dims.colLines - 1) * step + 0.32 * k;
  const midRel = (footRel + topRel) / 2;
  const baseSy = signSy + 0.16 * k + GAP - Math.min(footRel, midRel - colH / 2);
  const cardZ = zAt(FLOOR, baseSy);
  const wide = max([benchW, bodyW, room]) ?? room;
  const split = dims.title * k > wide;
  const titleFoot = Math.max(topRel, midRel + colH / 2) + GAP;
  const titles = map(split ? [1, 0] : [0], (j) => titleFoot + 0.15 * k + j * step);
  /** Card-local spot of column line i of n (y 1.2 above the card's base). */
  const colAt = (i: number, n: number) => ({ x: tableW / 2 + COL_GAP + colW / 2, y: 1.2, z: (SY * 1.2 - (midRel + ((n - 1) / 2 - i) * step)) / SZ });
  const titleAt = (j: number) => ({ x: -cardX, y: 1.2, z: (SY * 1.2 - titles[j]) / SZ });

  // Station rows below the bench.
  const width = (kind: ItemKind) =>
    kind === "tool" ? Math.max(dims.tool * k, 1.25) : kind === "rack" ? Math.max(dims.rack * k, dims.spools * spoolDx, 1.1) : Math.max(kind === "urai" ? 0 : dims.antar * k, kind === "antar" ? 0 : dims.urai * k, 1.15);
  const row = map(range(tools), () => "tool" as const);
  const rowW = (kinds: ItemKind[]) => sum(map(kinds, width)) + (kinds.length - 1) * ITEM_GAP;
  // The first choice whose rows all fit across: everything in one row, else two rows.
  const choices: ItemKind[][][] = [
    [["rack", ...row, "buttons"]],
    [["rack", ...row], ["urai", "antar"]],
    [row, ["rack", "urai", "antar"]],
    [row, ["rack", "buttons"]],
  ];
  const rows = find(choices, (c) => every(c, (r) => rowW(r) <= wide)) ?? choices[3];
  const placed = rows.reduce(
    (acc, kinds) => {
      const top = max(map(kinds, (kd) => reach(kd, k).top)) ?? 0;
      const foot = Math.min(...map(kinds, (kd) => reach(kd, k).foot));
      const base = acc.top - top;
      const xs = kinds.reduce((o, kd) => ({ at: o.at + width(kd) + ITEM_GAP, xs: [...o.xs, o.at + width(kd) / 2] }), { at: -rowW(kinds) / 2, xs: [] as number[] }).xs;
      const spots = map(kinds, (kind, i): { kind: ItemKind; at: Spot } => ({ kind, at: { x: xs[i], z: zAt(FLOOR, base) } }));
      return { top: base + foot - GAP, spots: [...acc.spots, ...spots] };
    },
    { top: benchFoot - GAP, spots: [] as { kind: ItemKind; at: Spot }[] }
  );
  const spotOf = (kind: ItemKind, i = 0) => placed.spots.filter((s) => s.kind === kind)[i]?.at ?? { x: 0, z: 0 };
  const buttons = spotOf("buttons");
  const column = some(placed.spots, { kind: "buttons" });
  const button = (kind: ItemKind, side: number): Spot => (column ? { x: buttons.x, z: buttons.z + (side * buttonGap(k)) / 2 } : spotOf(kind));
  const half = (max([benchW, bodyW, split ? Math.max(dims.who, dims.what) * k : dims.title * k, ...map(rows, rowW)]) ?? wide) / 2;

  return {
    k,
    sb,
    split,
    card: { x: cardX, z: cardZ, colAt, titleAt },
    sign: { sy: signSy, z: zAt(1, signSy) },
    spotOf,
    urai: button("urai", -1),
    antar: button("antar", 1),
    spoolDx,
    /** Station sign lines (card-local y of the glyph line and the name line). */
    toolSignY: [(SY * 0.3 + 0.46 * k) / SY, (SY * 0.3 + 0.14 * k) / SY],
    rackSignY: (SY * 1.06 + 0.34 * k) / SY,
    rackW: width("rack"),
    buttonSignY: (SY * 0.62 + 0.15 * k) / SY,
    /** Estimated screen box of the whole arrangement. */
    box: { sx0: -half, sx1: half, sy0: placed.top + GAP, sy1: baseSy + titles[titles.length - 1] + 0.15 * k },
    bounds: { x0: -half - 0.9, x1: half + 0.9, z0: cardZ - tableD / 2 - 1.2, z1: placed.spots.length ? zAt(FLOOR, placed.top) + 1.4 : benchD },
  };
}

export type PortraitPlan = ReturnType<typeof portraitPlan>;

/**
 * The plan for a w × h canvas: the text scale follows the zoom so labels keep
 * their pixel size, and the zoom follows the plan (a few rounds settle it).
 */
export function solvePortrait(ext: Extents, dims: Dims, tools: number, w: number, h: number) {
  const plan = (ppu: number) => portraitPlan(ext, dims, tools, clamp(textPx(w) / ppu, 1, 3), (w - 8) / ppu);
  const ppu = range(6).reduce((p) => portraitView(plan(p).box, w, h).ppu, 38);
  return plan(ppu);
}
