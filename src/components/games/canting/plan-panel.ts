import { map, max } from "lodash-es";
import { widestPanel } from "./content";
import { type PanelContent } from "./content-types";
import { DEPTH, UP, textWidth, type ScreenBox, type TextSizes } from "./look";
import type { SessionState } from "./state";
import type { Labels, Specification } from "./types";
import type { PanelLine } from "./content-types";

interface MeasureButtonInput {
  text: string;
}

/** The papan's measures for a step: lines broken to fit, board width and height (scaled with the text). */

export interface PanelLook {
  readonly content: PanelContent;
  readonly characters: number;
  readonly isCompact: boolean;
  readonly at: { readonly x: number; readonly y: number; readonly z: number };
  readonly width: number;
  readonly height: number;
  readonly pad: number;
  readonly size: { readonly title: number; readonly line: number; readonly button: number };
  readonly row: number;
  readonly buttonStep: number;
}

interface PanelLookFit {
  readonly characters?: number;
  readonly width?: number;
  readonly isCompact: boolean;
}

/** `chars` per line (wide canvases), or a board `width` the lines are broken to fit (tall canvases). */
export function panelLook(
  specification: Specification,
  labels: Labels,
  state: SessionState,
  text: TextSizes,
  textScale: number,
  fit: PanelLookFit
): Omit<PanelLook, "at"> {
  const { isCompact } = fit;
  const { title, line, button } = text;
  const size = { title: title * textScale, line: line * textScale, button: button * textScale };
  const pad = 0.26 * textScale;
  const perCharacter = textWidth("abcdefghijklmnopqrst", size.line) / 20;
  const characters = fit.characters ?? Math.max(18, Math.floor(((fit.width ?? 0) - 2 * pad) / perCharacter) - 1);
  const content = widestPanel(specification, labels, state, characters, isCompact);
  const measureLine = ({ text }: PanelLine) => textWidth(text, size.line);
  const measureButton = ({ text }: MeasureButtonInput) => textWidth(text, size.button);
  const widths = [
    textWidth(content.title, size.title),
    ...map(content.lines, measureLine),
    ...map(content.buttons, measureButton),
  ];
  const width = Math.max((max(widths) ?? 2) + 2 * pad, fit.width ?? 0);
  const row = size.line * 1.1;
  const buttonStep = size.button * 1.3;
  const height =
    pad +
    size.title +
    0.14 * textScale +
    content.lines.length * row +
    (content.buttons.length ? 0.16 * textScale + content.buttons.length * buttonStep : 0) +
    pad;
  return { content, characters, isCompact, width, height, pad, size, row, buttonStep };
}

export const panelBox = ({ at, width, height }: PanelLook): ScreenBox => ({
  screenX0: at.x - width / 2,
  screenX1: at.x + width / 2,
  screenY0: UP * at.y - DEPTH * at.z,
  screenY1: UP * (at.y + height) - DEPTH * at.z,
});
