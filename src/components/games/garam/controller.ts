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
export function createController(f: Flow, rake: Rake, ask: Ask) {
  const { spec, labels, state } = f;
  const offset = spec.offset ?? 0;

  /** One click: raking rounds take steps, pick questions take pans, the board takes the rest. */
  const tap = (t: Target | null) => {
    if (state.done) return;
    const r = f.round();
    match(t ?? {})
      .with({ button: "undo" }, () => rake.undo())
      .with({ button: "hint" }, () => (r.kind === "rake" ? rake.hint() : ask.hint()))
      .with({ button: P.string.startsWith("lane:") }, ({ button }) => rake.choose(button.slice(5) as Lanes))
      .with({ button: P.string.startsWith("opt") }, ({ button }) => ask.answer(Number(button.slice(3))))
      .with({ pan: P.string }, ({ pan }) => (r.kind === "rake" ? rake.step(panOf(pan), true) : ask.pick(panOf(pan))))
      .otherwise(() => undefined);
  };

  const panNote = (key: string) => {
    const p = panOf(key);
    const r = f.round();
    const name = panName(spec, labels, p);
    const k = numberAt(state.path, offset, p);
    const flags = r.kind === "ask" ? compact([r.flag]) : (r.flags ?? []);
    const flag = includes(map(flags, keyOf), key) ? fill(labels.noteFlag, { pan: name }) : "";
    const clue = r.kind === "rake" ? r.clues?.[key] : undefined;
    const body = !inWindow(spec.rows, spec.cols, p)
      ? fill(labels.noteGhost, { pan: name })
      : samePan(p, headOf(state.path)) && r.kind === "rake"
        ? fill(labels.noteHead, { pan: name, k: k ?? 0 })
        : k !== null
          ? fill(labels.notePanRaked, { pan: name, k })
          : clue !== undefined
            ? fill(labels.noteClue, { pan: name, k: clue })
            : fill(labels.notePan, { pan: name });
    const pick = r.kind === "ask" && r.pick ? labels.notePick : "";
    return join(compact([flag, body, pick]), " ");
  };

  const laneNote = (l: string) =>
    match(l)
      .with("rows", () => labels.noteLaneRows)
      .with("cols", () => labels.noteLaneCols)
      .with("diagonals", () => labels.noteLaneDiagonals)
      .otherwise(() => labels.noteLaneShells);

  /** The long explanation of whatever the pointer reaches. */
  const noteFor = (t: Target): string | null =>
    match(t)
      .with({ button: "undo" }, () => labels.noteUndo)
      .with({ button: "hint" }, () => labels.noteHint)
      .with({ button: P.string.startsWith("lane:") }, ({ button }) => laneNote(button.slice(5)))
      .with({ button: P.string }, () => labels.noteOption)
      .with({ pan: P.string }, ({ pan }) => panNote(pan))
      .otherwise(() => null);

  const hoverAt = (t: Target | null) => {
    if (sameTarget(t, state.hover) || (!t && !state.hover)) return;
    state.hover = t;
    f.view.syncHover();
    const note = t && !state.busy && !state.done && !state.drawing ? noteFor(t) : null;
    if (note) f.note(note);
  };

  return { tap, hoverAt };
}

export type Controller = ReturnType<typeof createController>;
