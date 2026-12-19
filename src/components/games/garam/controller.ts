import { compact, includes, join, map } from "lodash-es";
import { P, match } from "ts-pattern";
import type { Ask } from "./ask";
import type { Flow } from "./flow";
import { keyOf, panOf, samePan } from "./order";
import type { Rake } from "./rake";
import { headOf, inWindow, numberAt } from "./rules";
import { sameTarget, type Target } from "./state";
import { fill, panName } from "./text";
import type { Lanes } from "./types";

/** Player actions (a click or a key on whatever is under the pointer) and the hover notes that explain each piece. */
export function createController(flow: Flow, rake: Rake, ask: Ask) {
  const { undo, choose, step } = rake;
  const { spec, labels, state, view } = flow;
  const offset = spec.offset ?? 0;

  /** One click: raking rounds take steps, pick questions take pans, the board takes the rest. */
  const tap = (target: Target | null) => {
    if (state.isDone) return;
    const round = flow.round();
    match(target ?? {})
      .with({ button: "undo" }, () => undo())
      .with({ button: "hint" }, () => (round.kind === "rake" ? rake.hint() : ask.hint()))
      .with({ button: P.string.startsWith("lane:") }, ({ button }) => choose(button.slice(5) as Lanes))
      .with({ button: P.string.startsWith("opt") }, ({ button }) => ask.answer(Number(button.slice(3))))
      .with({ pan: P.string }, ({ pan }) => (round.kind === "rake" ? step(panOf(pan), true) : ask.pick(panOf(pan))))
      .otherwise(() => undefined);
  };

  const panNote = (key: string) => {
    const pan = panOf(key);
    const round = flow.round();
    const name = panName(spec, labels, pan);
    const k = numberAt(state.path, offset, pan);
    const flags = round.kind === "ask" ? compact([round.flag]) : (round.flags ?? []);
    const flag = includes(map(flags, keyOf), key) ? fill(labels.noteFlag, { pan: name }) : "";
    const clue = round.kind === "rake" ? round.clues?.[key] : undefined;
    const isHead = samePan(pan, headOf(state.path)) && round.kind === "rake";
    const isGhost = !inWindow(spec.rows, spec.cols, pan);
    const body = match({ isGhost, isHead, k, clue })
      .with({ isGhost: true }, () => fill(labels.noteGhost, { pan: name }))
      .with({ isHead: true }, () => fill(labels.noteHead, { pan: name, k: k ?? 0 }))
      .with({ k: P.number }, ({ k: raked }) => fill(labels.notePanRaked, { pan: name, k: raked }))
      .with({ clue: P.nonNullable }, ({ clue: given }) => fill(labels.noteClue, { pan: name, k: given }))
      .otherwise(() => fill(labels.notePan, { pan: name }));
    const pick = round.kind === "ask" && round.pick ? labels.notePick : "";
    return join(compact([flag, body, pick]), " ");
  };

  const laneNote = (l: string) =>
    match(l)
      .with("rows", () => labels.noteLaneRows)
      .with("cols", () => labels.noteLaneCols)
      .with("diagonals", () => labels.noteLaneDiagonals)
      .otherwise(() => labels.noteLaneShells);

  /** The long explanation of whatever the pointer reaches. */
  const noteFor = (target: Target): string | null =>
    match(target)
      .with({ button: "undo" }, () => labels.noteUndo)
      .with({ button: "hint" }, () => labels.noteHint)
      .with({ button: P.string.startsWith("lane:") }, ({ button }) => laneNote(button.slice(5)))
      .with({ button: P.string }, () => labels.noteOption)
      .with({ pan: P.string }, ({ pan }) => panNote(pan))
      .otherwise(() => null);

  const hoverAt = (target: Target | null) => {
    if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
    state.hover = target;
    view.syncHover();
    const note = target && !state.isBusy && !state.isDone && !state.isDrawing ? noteFor(target) : null;
    if (note) flow.note(note);
  };

  return { tap, hoverAt };
}

export type Controller = ReturnType<typeof createController>;
