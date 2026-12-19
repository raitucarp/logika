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
  sprite: THREE.Sprite;
  /** Longer explanation (KaTeX) shown when the line is hovered. */
  note: string;
  /** School id for school lines. */
  school?: number;
  text: string;
}

export function buildBoard(spec: Spec, labels: Labels, palette: GamePalette) {
  const style = {
    title: { color: palette.paper, background: palette.ink, border: palette.ink, size: 0.3 },
    school: { color: palette.ink, background: palette.paper, border: palette.sage, size: 0.3 },
    hazard: { color: palette.ink, background: "#f2dcd2", border: palette.soga, size: 0.3 },
    done: { color: palette.paper, background: palette.sage, border: palette.ink, size: 0.3 },
  } satisfies Record<string, TextSpriteOptions>;

  const title = textSprite(labels.boardTitle, style.title);
  const line = (text: string, note: string, look: TextSpriteOptions, school?: number): BoardLine => ({
    sprite: pickable(textSprite(text, look), { boardNote: note }),
    note,
    school,
    text,
  });

  const schoolLines = spec.fillAll
    ? [line(spec.banner ?? "", labels.noteFill, style.school)]
    : map(schoolsOf(spec), (s) =>
        s.clue
          ? line(fill(labels.boardLine, { fish: fishName(s.fish, labels), clue: clueText(UNI, spec, s.clue) }), clueNote(spec, s.clue, labels), style.school, s.id)
          : line("", "", style.school)
      );
  const hazardLines = map(spec.hazards ?? [], (h) =>
    line(fill(labels.boardLine, { fish: labels.hazardName, clue: clueText(UNI, spec, h) }), clueNote(spec, h, labels), style.hazard)
  );
  const lines = [...schoolLines, ...hazardLines];

  /** Tick off a caught school's line. */
  const markDone = (school: number) =>
    lines
      .filter((l) => l.school === school)
      .forEach((l) => retext(l.sprite, `${labels.doneMark} ${l.text}`, style.done));

  return { title, lines, sprites: [title, ...map(lines, "sprite")], markDone };
}
