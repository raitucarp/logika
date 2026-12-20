import { clamp, flatMap, map, max, min, range } from "lodash-es";
import type { IsometricStage } from "../engine";
import { createFramer, wideView } from "./frame";
import { type ScreenBox } from "./frame-points";
import { TOOL_DELTA_X } from "./layout";
import { toolGlyph, type OrderInformation } from "./order";
import type { Wide } from "./place";
import { solvePortrait } from "./plan";
import type { Dimensions } from "./plan-parts";
import type { Scene } from "./scene";
import { measure } from "./sprites";
import { cardText } from "./text";
import { fill, toolName } from "./peg-text";
import type { Labels, Specification } from "./types";
import type { Tool } from "./order";
import type { CardText } from "./card";
import type { SeenState, ToolSignSlots } from "./modes-types";

/**
 * Picks the arrangement for the canvas shape: when it turns portrait
 * (aspect < 1.1), changes shape there, or turns wide again, the workshop is rearranged and the camera
 * reframed on the pieces of every order of the level, so it never jumps
 * between orders. Call `fit()` every frame; it only acts on a change.
 */

/** CSS px per unit of label size on wide screens: a 0.28 label gets glyphs of at least 12.3 px. */
const WIDE_TEXT = 66;

const widest = (texts: string[], size: number) => {
  const measureText = (text: string) => measure(text, size);
  return max(map(texts, measureText)) ?? 0;
};

const readFormulaLine = ({ formula }: CardText) => (formula ? [formula] : []);
const countCardLines = ({ rows, formula }: CardText) => rows.length + (formula ? 1 : 0);

/** The level's sign widths at text scale 1. */
function dimensionsOf(specification: Specification, labels: Labels, information: OrderInformation[]): Dimensions {
  const { toolSignShort, toolSign, rackSign, uraiSign, antarSign } = labels;
  const createCard = (order: OrderInformation) => cardText(order, labels, !!specification.hints);
  const cards = map(information, createCard);
  const createTool = ({ tools }: OrderInformation) => {
    const describeTool = (tool: Tool, index: number) => ({
      key: index + 1,
      glyph: toolGlyph(tool),
      name: toolName(labels, tool.kind),
    });
    return map(tools, describeTool);
  };
  const tools = flatMap(information, createTool);
  const writeShortSign = (tool: ToolSignSlots) => fill(toolSignShort, tool);
  const writeFullSign = (tool: ToolSignSlots) => fill(toolSign, tool);
  const readLength = ({ rack }: OrderInformation) => rack.length;
  return {
    title: widest(map(cards, "title"), 0.3),
    who: widest(map(cards, "who"), 0.3),
    what: widest(map(cards, "what"), 0.3),
    column: Math.max(widest(flatMap(cards, "rows"), 0.28), widest(flatMap(cards, readFormulaLine), 0.32)),
    columnLines: max(map(cards, countCardLines)) ?? 1,
    tool: Math.max(widest(map(tools, writeShortSign), 0.28), widest(map(tools, "name"), 0.28)),
    full: widest(map(tools, writeFullSign), 0.28),
    rack: measure(rackSign, 0.28),
    urai: measure(uraiSign, 0.3),
    antar: measure(antarSign, 0.3),
    spools: max(map(information, readLength)) ?? 1,
  };
}

const union = (boxes: ScreenBox[]): ScreenBox => ({
  screenX0: min(map(boxes, "screenX0")) ?? -5,
  screenX1: max(map(boxes, "screenX1")) ?? 5,
  screenY0: min(map(boxes, "screenY0")) ?? -3,
  screenY1: max(map(boxes, "screenY1")) ?? 3,
});

export interface LayoutDependencies {
  readonly stage: IsometricStage;
  readonly scene: Scene;
  readonly specification: Specification;
  readonly labels: Labels;
  readonly information: OrderInformation[];
  /** Index of the order on the bench now. */
  readonly current: () => number;
  /** Puts the session state back on the rebuilt pieces. */
  readonly refresh: () => void;
}

export function createLayout(layoutDependencies: LayoutDependencies) {
  const { stage, scene, specification, labels, information, current, refresh } = layoutDependencies;
  const framer = createFramer(stage);
  const seen: SeenState = { aspect: -1, dimensions: null };
  const textOf = (index: number) => cardText(information[index], labels, !!specification.hints);
  const show = (index: number) => scene.setOrder(information[index], textOf(index));

  /**
   * Rearranges for the shape and frames the pieces of every order (on wide
   * screens the first order, whose reach already spans every order). Wide
   * screens enlarge the text when the zoom alone would shrink it below 12 px.
   */
  const arrange = (width: number, height: number, isPortrait: boolean) => {
    const dimensions = (seen.dimensions ??= dimensionsOf(specification, labels, information));
    const wideOf = (textScale: number): Wide => {
      const toolDeltaX = Math.max(TOOL_DELTA_X, dimensions.full * textScale + 0.2);
      const { external } = scene;
      return {
        textScale,
        toolDeltaX,
        toolX0: Math.max(
          -((external.tools - 1) * toolDeltaX) / 2 - 0.3,
          external.rackX + ((dimensions.urai + dimensions.full) * textScale) / 2 + 0.15
        ),
      };
    };
    const frame = (wide: Wide) => {
      scene.setMode(
        isPortrait ? solvePortrait(scene.external, dimensions, scene.external.tools, width, height) : null,
        wide
      );
      const measureOrderFrame = (index: number) => {
        show(index);
        return scene.frameBox();
      };
      return union(map(isPortrait ? range(information.length) : [0], measureOrderFrame));
    };
    const first = frame(wideOf(1));
    const wideTextScale = isPortrait ? 1 : clamp(WIDE_TEXT / wideView(first, width, height).ppu, 1, 1.6);
    const box = wideTextScale > 1.001 ? frame(wideOf(wideTextScale)) : first;
    show(current());
    refresh();
    framer.refit(box);
  };

  const fit = () => {
    const { clientWidth: width, clientHeight: height } = stage.canvas;
    const isPortrait = width > 0 && height > 0 && width / height < 1.1;
    const aspect = width / Math.max(1, height);
    if (Math.abs(aspect - seen.aspect) > 0.01) {
      seen.aspect = aspect;
      arrange(width, height, isPortrait);
    }
    framer.fit();
  };

  return { fit };
}
