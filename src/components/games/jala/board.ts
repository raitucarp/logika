import type * as THREE from "three";
import { map } from "lodash-es";
import { pickable } from "../engine";
import type { GamePalette } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";
import { clueNote, fill, fishName, UNIFORM } from "./notation";
import { clueText } from "./notation-clue";
import { schoolsOf } from "./rules";
import { retext, textSprite } from "./sprites";
import type { Labels, Specification, ClueSpecification } from "./types";
import type { School } from "./rules";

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

export function buildBoard(specification: Specification, labels: Labels, palette: GamePalette) {
  const { paper, ink, sage, soga } = palette;
  const { boardTitle, noteFill, hazardName, doneMark } = labels;
  const { fillAll, banner, hazards } = specification;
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
  const createSchoolLine = ({ clue, fish, id }: School) =>
    clue
      ? line(
          fill(labels.boardLine, { fish: fishName(fish, labels), clue: clueText(UNIFORM, specification, clue) }),
          clueNote(specification, clue, labels),
          style.school,
          id
        )
      : line("", "", style.school);

  const schoolLines = fillAll
    ? [line(banner ?? "", noteFill, style.school)]
    : map(schoolsOf(specification), createSchoolLine);
  const createHazardLine = (clue: ClueSpecification) =>
    line(
      fill(labels.boardLine, { fish: hazardName, clue: clueText(UNIFORM, specification, clue) }),
      clueNote(specification, clue, labels),
      style.hazard
    );
  const hazardLines = map(hazards ?? [], createHazardLine);
  const lines = [...schoolLines, ...hazardLines];

  /** Tick off a caught school's line. */
  const markDone = (school: number) => {
    const isSchool = (boardLine: BoardLine) => boardLine.school === school;
    const tickOffLine = ({ sprite, text }: BoardLine) => retext(sprite, `${doneMark} ${text}`, style.done);
    return lines.filter(isSchool).forEach(tickOffLine);
  };

  return { title, lines, sprites: [title, ...map(lines, "sprite")], markDone };
}
