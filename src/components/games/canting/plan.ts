import { flatMap, map, maxBy, range } from "lodash-es";
import { pixelsPerUnit } from "./frame";
import { DEPTH, REFERENCE, TEXT_MIN, UP, letterPixels, textFor, type ScreenBox, type Shape } from "./look";
import { frameLook, placedBox, type FrameLook } from "./plan-frame";
import { panelBox, panelLook, type PanelLook } from "./plan-panel";
import { type SessionState } from "./state";
import type { ClothSpecification, Labels, Specification } from "./types";
import { cellScales, clothsOf, floorY, SCALES, TALL_WIDTH, union, WIDE_CHARACTERS } from "./plan-helpers";

interface CreateFrameLookInput {
  cloth: ClothSpecification;
  counts: Record<string, number> | null;
}

interface IsPixelsAbovePixelsInput {
  pixels: number;
}

export type { PanelLook } from "./plan-panel";

/**
 * The arrangement of one step for one canvas shape: wide canvases stand the
 * papan right of the gawangan (a twin gawangan beside the first); tall ones
 * put the papan in front, below the cloth (a twin gawangan behind and above,
 * or beside it with small cells). The planner picks the largest cells, then
 * the smallest text scale whose letters are plenty on the shape's reference
 * canvas, then the papan width that frames everything largest.
 */

export interface PlacedFrame {
  readonly look: FrameLook;
  readonly at: { readonly x: number; readonly y: number; readonly z: number };
}

export interface Plan {
  readonly textScale: number;
  readonly shape: Shape;
  readonly frames: PlacedFrame[];
  readonly panel: PanelLook;
  readonly box: ScreenBox;
}

/** How one arrangement is tried: papan fit `k`, cell scale `g`, twin gawangan beside (not behind) on tall canvases. */
interface Option {
  readonly fitIndex: number;
  readonly cellScale: number;
  readonly isSide: boolean;
}

/** Gawangan side by side from x = 0, grids on one line. */
const inRow = (first: FrameLook, twin: FrameLook | undefined, y: number): PlacedFrame[] => [
  { look: first, at: { x: -first.extent.screenX0, y, z: 0 } },
  ...(twin
    ? [{ look: twin, at: { x: first.extent.screenX1 - first.extent.screenX0 + 0.8 - twin.extent.screenX0, y, z: 0 } }]
    : []),
];

const toPlacedBox = ({ look, at }: PlacedFrame) => placedBox(look, at.x, at.y, at.z);

const boxOf = (frames: PlacedFrame[]) => union(map(frames, toPlacedBox));

export function planAt(
  specification: Specification,
  labels: Labels,
  state: SessionState,
  shape: Shape,
  textScale: number,
  option: Option
): Plan {
  const { fitIndex, isSide } = option;
  const text = textFor(shape);
  const createFrameLook = ({ cloth, counts }: CreateFrameLookInput, index: number) =>
    frameLook(cloth, counts, labels, text, textScale, index === 0, option.cellScale);
  const [first, twin] = map(clothsOf(specification, state.step), createFrameLook);
  const lift = Math.max(floorY(first), twin ? floorY(twin) : 0);
  if (shape === "wide") {
    const frames = inRow(first, twin, lift);
    const fbox = boxOf(frames);
    const draftPanel = panelLook(specification, labels, state, text, textScale, {
      characters: WIDE_CHARACTERS[fitIndex],
      isCompact: false,
    });
    const y = Math.max(0.12, ((fbox.screenY0 + fbox.screenY1) / 2 + DEPTH * 0.3) / UP - draftPanel.height / 2);
    const panel = { ...draftPanel, at: { x: fbox.screenX1 + 0.6 + draftPanel.width / 2, y, z: 0.3 } };
    return { textScale, shape, frames, panel, box: union([fbox, panelBox(panel)]) };
  }
  const row = isSide ? boxOf(inRow(first, twin, 0)) : null;
  const span = row
    ? row.screenX1 - row.screenX0
    : Math.max(first.extent.screenX1 - first.extent.screenX0, twin ? twin.extent.screenX1 - twin.extent.screenX0 : 0);
  const draftPanel = panelLook(specification, labels, state, text, textScale, {
    width: span * TALL_WIDTH[fitIndex],
    isCompact: shape === "phone",
  });
  const panel = { ...draftPanel, at: { x: 0, y: 0.12, z: 1.6 } };
  const panelTop = panelBox(panel).screenY1;
  if (row) {
    const y = Math.max(lift, (panelTop + 0.3 - row.screenY0) / UP);
    const createFrame = (placedFrame: PlacedFrame) => ({
      ...placedFrame,
      at: { ...placedFrame.at, x: placedFrame.at.x - (row.screenX0 + row.screenX1) / 2 },
    });
    const frames = map(inRow(first, twin, y), createFrame);
    return { textScale, shape, frames, panel, box: union([boxOf(frames), panelBox(panel)]) };
  }
  const y0 = Math.max(floorY(first), (panelTop + 0.3 - first.extent.screenY0) / UP);
  const top0 = placedBox(first, 0, y0, 0).screenY1;
  const behind = (frameLook: FrameLook): PlacedFrame => ({
    look: frameLook,
    at: {
      x: -(frameLook.extent.screenX0 + frameLook.extent.screenX1) / 2,
      y: Math.max(floorY(frameLook), (top0 + 0.3 - frameLook.extent.screenY0 - DEPTH * 2.2) / UP),
      z: -2.2,
    },
  });
  const frames: PlacedFrame[] = [
    { look: first, at: { x: -(first.extent.screenX0 + first.extent.screenX1) / 2, y: y0, z: 0 } },
    ...(twin ? [behind(twin)] : []),
  ];
  return { textScale, shape, frames, panel, box: union([boxOf(frames), panelBox(panel)]) };
}

/** The step's plan for a shape (see the file note). */
export function planFor(specification: Specification, labels: Labels, state: SessionState, shape: Shape): Plan {
  const ref = REFERENCE[shape];
  const ppu = ({ box }: Plan) => pixelsPerUnit(box, ref.width, ref.height);
  const isTwin = clothsOf(specification, state.step).length > 1 && shape !== "wide";
  const atScale = (textScale: number, cellScale: number) => {
    const createTry = (index: number) => {
      const planAtIsSide = (isSide: boolean) =>
        planAt(specification, labels, state, shape, textScale, { fitIndex: index, cellScale, isSide });
      return map(isTwin ? [false, true] : [false], planAtIsSide);
    };
    const tries = flatMap(range(WIDE_CHARACTERS.length), createTry);
    const plan = maxBy(tries, ppu) ?? tries[0];
    return { plan, pixels: letterPixels(TEXT_MIN * textScale, ppu(plan)) };
  };
  const listPlansAtCellScale = (cellScale: number) => {
    const createScaledPlan = (scale: number) => atScale(scale, cellScale);
    return map(SCALES, createScaledPlan);
  };
  const all = flatMap(cellScales(specification, state, shape), listPlansAtCellScale);
  const isPixelsAbovePixels = ({ pixels }: IsPixelsAbovePixelsInput) => pixels >= ref.pixels;
  const enough = all.find(isPixelsAbovePixels);
  return (enough ?? maxBy(all, "pixels") ?? all[0]).plan;
}
