import { compact, constant, includes, join, map } from "lodash-es";
import { P, match } from "ts-pattern";
import type { Ask } from "./ask";
import type { Flow } from "./flow";
import { keyOf, panOf, samePan } from "./order";
import type { Rake } from "./rake";
import { headOf, inWindow, numberAt } from "./rules";
import { sameTarget, type Target } from "./state";
import { fill, panName } from "./text";
import type { Lanes } from "./types";

interface WhenLaneButtonInput {
  button: `lane:${string}`;
}

interface WhenOptionButtonInput {
  button: `opt${string}`;
}

interface WhenPanTappedInput {
  pan: string;
}

interface WhenRakedInput {
  raked: number;
}

interface WhenWithClueInput {
  clue: number;
}

/** Player actions (a click or a key on whatever is under the pointer) and the hover notes that explain each piece. */
export function createController(flow: Flow, rake: Rake, ask: Ask) {
  const { undo, choose, step } = rake;
  const { specification, labels, state, view } = flow;
  const offset = specification.offset ?? 0;

  /** One click: raking rounds take steps, pick questions take pans, the board takes the rest. */
  const tap = (target: Target | null) => {
    if (state.isDone) return;
    const round = flow.round();
    const whenUndo = () => undo();
    const whenHint = () => (round.kind === "rake" ? rake.hint() : ask.hint());
    const whenLaneButton = ({ button }: WhenLaneButtonInput) => choose(button.slice(5) as Lanes);
    const whenOptionButton = ({ button }: WhenOptionButtonInput) => ask.answer(Number(button.slice(3)));
    const whenPanTapped = ({ pan }: WhenPanTappedInput) =>
      round.kind === "rake" ? step(panOf(pan), true) : ask.pick(panOf(pan));
    match(target ?? {})
      .with({ button: "undo" }, whenUndo)
      .with({ button: "hint" }, whenHint)
      .with({ button: P.string.startsWith("lane:") }, whenLaneButton)
      .with({ button: P.string.startsWith("opt") }, whenOptionButton)
      .with({ pan: P.string }, whenPanTapped)
      .otherwise(constant(undefined));
  };

  const panNote = (key: string) => {
    const pan = panOf(key);
    const round = flow.round();
    const name = panName(specification, labels, pan);
    const tallyNumber = numberAt(state.path, offset, pan);
    const flags = round.kind === "ask" ? compact([round.flag]) : (round.flags ?? []);
    const flag = includes(map(flags, keyOf), key) ? fill(labels.noteFlag, { pan: name }) : "";
    const clue = round.kind === "rake" ? round.clues?.[key] : undefined;
    const isHead = samePan(pan, headOf(state.path)) && round.kind === "rake";
    const isGhost = !inWindow(specification.rows, specification.columns, pan);
    const whenGhost = () => fill(labels.noteGhost, { pan: name });
    const whenHead = () => fill(labels.noteHead, { pan: name, k: tallyNumber ?? 0 });
    const whenRaked = ({ raked }: WhenRakedInput) => fill(labels.notePanRaked, { pan: name, k: raked });
    const whenWithClue = ({ clue: given }: WhenWithClueInput) => fill(labels.noteClue, { pan: name, k: given });
    const otherwiseBody = () => fill(labels.notePan, { pan: name });
    const body = match({ isGhost, isHead, raked: tallyNumber, clue })
      .with({ isGhost: true }, whenGhost)
      .with({ isHead: true }, whenHead)
      .with({ raked: P.number }, whenRaked)
      .with({ clue: P.nonNullable }, whenWithClue)
      .otherwise(otherwiseBody);
    const pick = round.kind === "ask" && round.pick ? labels.notePick : "";
    return join(compact([flag, body, pick]), " ");
  };

  const laneNote = (laneKind: string) =>
    match(laneKind)
      .with("rows", constant(labels.noteLaneRows))
      .with("cols", constant(labels.noteLaneCols))
      .with("diagonals", constant(labels.noteLaneDiagonals))
      .otherwise(constant(labels.noteLaneShells));

  /** The long explanation of whatever the pointer reaches. */
  const noteFor = (target: Target): string | null => {
    const whenLaneNote = ({ button }: WhenLaneButtonInput) => laneNote(button.slice(5));
    const whenPanNote = ({ pan }: WhenPanTappedInput) => panNote(pan);
    return match(target)
      .with({ button: "undo" }, constant(labels.noteUndo))
      .with({ button: "hint" }, constant(labels.noteHint))
      .with({ button: P.string.startsWith("lane:") }, whenLaneNote)
      .with({ button: P.string }, constant(labels.noteOption))
      .with({ pan: P.string }, whenPanNote)
      .otherwise(constant(null));
  };

  const hoverAt = (target: Target | null) => {
    if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
    state.hover = target;
    view.synchronizeHover();
    const note = target && !state.isBusy && !state.isDone && !state.isDrawing ? noteFor(target) : null;
    if (note) flow.note(note);
  };

  return { tap, hoverAt };
}

export type Controller = ReturnType<typeof createController>;
