import { clamp, every, find, map, max, range, some, sum } from "lodash-es";
import { match } from "ts-pattern";
import { portraitView } from "./frame";
import { CARD_SCALE, FLOOR, type Extents, type Spot } from "./layout";
import { BENCH_SCALE, buttonGap, COL_GAP, GAP, ITEM_GAP, reach, SY, SZ, textPx, zAt, type Dims, type ItemKind } from "./plan-parts";

/**
 * The portrait (phone) arrangement of the workshop, top to bottom: the
 * order card (its title over the small board, the wanted threads beside it),
 * the bench sign row, the enlarged workbench, then the stations in one row
 * (or two: tools, then the rack and the counter buttons, Urai behind Antar). Site-local x runs across
 * the screen; a point at height y and depth z shows at sy = SY·y − SZ·z.
 */

/** The plan for text scale `k` when a row or title may span `room` screen units. */
export function portraitPlan(ext: Extents, dims: Dims, tools: number, k: number, room: number) {
  const { col, colLines, title, tool, antar, urai, who, what } = dims;
  const { w, d } = ext;
  const sb = BENCH_SCALE;
  const spoolDx = Math.max(0.9, 0.55 * k);
  const benchW = w * sb + 0.22;
  const benchD = d * sb + 0.22;
  const benchTop = -SY * 0.18 + (SZ * benchD) / 2 + 0.1 + 0.17 * k;
  const benchFoot = -SY * 0.3 - (SZ * benchD) / 2 - 0.05;

  const signSy = benchTop + GAP + 0.16 * k;

  // Order card: small board on its table, the wanted threads in a column beside it, the title above.
  const tableW = w * CARD_SCALE + 0.4;
  const tableD = d * CARD_SCALE + 0.4;
  const colW = col * k;
  const bodyW = tableW + COL_GAP + colW;
  const cardX = -bodyW / 2 + tableW / 2;
  const footRel = -SZ * (tableD / 2) - 0.06;
  const topRel = SY * 1.06 + SZ * (d * CARD_SCALE * 0.36 + 0.3) + 0.14 * k;
  const step = 0.36 * k;
  const colH = (colLines - 1) * step + 0.32 * k;
  const midRel = (footRel + topRel) / 2;
  const baseSy = signSy + 0.16 * k + GAP - Math.min(footRel, midRel - colH / 2);
  const cardZ = zAt(FLOOR, baseSy);
  const wide = max([benchW, bodyW, room]) ?? room;
  const isSplit = title * k > wide;
  const titleFoot = Math.max(topRel, midRel + colH / 2) + GAP;
  const titles = map(isSplit ? [1, 0] : [0], (j) => titleFoot + 0.15 * k + j * step);
  /** Card-local spot of column line i of n (y 1.2 above the card's base). */
  const colAt = (index: number, n: number) => ({ x: tableW / 2 + COL_GAP + colW / 2, y: 1.2, z: (SY * 1.2 - (midRel + ((n - 1) / 2 - index) * step)) / SZ });
  const titleAt = (j: number) => ({ x: -cardX, y: 1.2, z: (SY * 1.2 - titles[j]) / SZ });

  // Station rows below the bench.
  const width = (kind: ItemKind) =>
    match(kind)
      .with("tool", () => Math.max(tool * k, 1.25))
      .with("rack", () => Math.max(dims.rack * k, dims.spools * spoolDx, 1.1))
      .otherwise(() => Math.max(kind === "urai" ? 0 : antar * k, kind === "antar" ? 0 : urai * k, 1.15));
  const row = map(range(tools), () => "tool" as const);
  const rowW = (kinds: ItemKind[]) => sum(map(kinds, width)) + (kinds.length - 1) * ITEM_GAP;
  // The first choice whose rows all fit across: everything in one row, else two rows.
  const choices: ItemKind[][][] = [
    [["rack", ...row, "buttons"]],
    [["rack", ...row], ["urai", "antar"]],
    [row, ["rack", "urai", "antar"]],
    [row, ["rack", "buttons"]],
  ];
  const rows = find(choices, (choice) => every(choice, (r) => rowW(r) <= wide)) ?? choices[3];
  const placed = rows.reduce<{ top: number; spots: { kind: ItemKind; at: Spot }[] }>(
    (acc, kinds) => {
      const top = max(map(kinds, (itemKind) => reach(itemKind, k).top)) ?? 0;
      const foot = Math.min(...map(kinds, (itemKind) => reach(itemKind, k).foot));
      const base = acc.top - top;
      const xs = kinds.reduce<{ at: number; xs: number[] }>(({ at, xs }, itemKind) => ({ at: at + width(itemKind) + ITEM_GAP, xs: [...xs, at + width(itemKind) / 2] }), { at: -rowW(kinds) / 2, xs: [] }).xs;
      const spots = map(kinds, (kind, index): { kind: ItemKind; at: Spot } => ({ kind, at: { x: xs[index], z: zAt(FLOOR, base) } }));
      return { top: base + foot - GAP, spots: [...acc.spots, ...spots] };
    },
    { top: benchFoot - GAP, spots: [] }
  );
  const spotOf = (kind: ItemKind, index = 0) => placed.spots.filter((spot) => spot.kind === kind)[index]?.at ?? { x: 0, z: 0 };
  const buttons = spotOf("buttons");
  const isColumn = some(placed.spots, { kind: "buttons" });
  const button = (kind: ItemKind, side: number): Spot => (isColumn ? { x: buttons.x, z: buttons.z + (side * buttonGap(k)) / 2 } : spotOf(kind));
  const half = (max([benchW, bodyW, isSplit ? Math.max(who, what) * k : title * k, ...map(rows, rowW)]) ?? wide) / 2;

  return {
    k,
    sb,
    isSplit,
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
export function solvePortrait(ext: Extents, dims: Dims, tools: number, width: number, height: number) {
  const plan = (ppu: number) => portraitPlan(ext, dims, tools, clamp(textPx(width) / ppu, 1, 3), (width - 8) / ppu);
  const ppu = range(6).reduce((p) => portraitView(plan(p).box, width, height).ppu, 38);
  return plan(ppu);
}
