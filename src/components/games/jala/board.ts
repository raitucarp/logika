import type * as THREE from "three";
import { map } from "lodash-es";
import { pickable } from "../engine";
import type { GamePalette } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";
import { clueNote, clueText, fill, fishName, UNI } from "./notation";
import { schoolsOf } from "./rules";
import { retext, textSprite } from "./sprites";
import type { Labels, Spec } from "./types";

/**
 * The fishermen's board ("Kabar Nelayan"): one line per school and per reef,
 * each written in its clue form. Hovering a line re-explains the form; a
 * caught school's line turns green with a tick.
 */

export interface BoardLine {
  readonly sprite: THREE.Sprite;
  /** Longer explanation (KaTeX) shown when the line is hovered. */
  readonly note: string;
  /** School id for school lines. */
  readonly school?: number;
  readonly text: string;
}

export function buildBoard(spec: Spec, labels: Labels, palette: GamePalette) {
  const { paper, ink, sage, soga } = palette;
  const { boardTitle, noteFill, hazardName, doneMark } = labels;
  const { fillAll, banner, hazards } = spec;
  const style = {
    title: { color: paper, background: ink, border: ink, size: 0.3 },
    school: { color: ink, background: paper, border: sage, size: 0.3 },
    hazard: { color: ink, background: "#f2dcd2", border: soga, size: 0.3 },
    done: { color: paper, background: sage, border: ink, size: 0.3 },
  } satisfies Record<string, TextSpriteOptions>;

  const title = textSprite(boardTitle, style.title);
  const line = (text: string, note: string, look: TextSpriteOptions, school?: number): BoardLine => ({
    sprite: pickable(textSprite(text, look), { boardNote: note }),
    note,
    school,
    text,
  });

  const schoolLines = fillAll
    ? [line(banner ?? "", noteFill, style.school)]
    : map(schoolsOf(spec), ({ clue, fish, id }) =>
        clue
          ? line(fill(labels.boardLine, { fish: fishName(fish, labels), clue: clueText(UNI, spec, clue) }), clueNote(spec, clue, labels), style.school, id)
          : line("", "", style.school)
      );
  const hazardLines = map(hazards ?? [], (clue) =>
    line(fill(labels.boardLine, { fish: hazardName, clue: clueText(UNI, spec, clue) }), clueNote(spec, clue, labels), style.hazard)
  );
  const lines = [...schoolLines, ...hazardLines];

  /** Tick off a caught school's line. */
  const markDone = (school: number) =>
    lines
      .filter((boardLine) => boardLine.school === school)
      .forEach(({ sprite, text }) => retext(sprite, `${doneMark} ${text}`, style.done));

  return { title, lines, sprites: [title, ...map(lines, "sprite")], markDone };
}
