import { includes } from "lodash-es";
import { P, match } from "ts-pattern";
import type { Flow } from "./flow";
import { toolGlyph } from "./order";
import { sameTarget, type SessionState, type Target } from "./state";
import { fill, spoolNote, threadNote, toolNote } from "./text";
import type { Labels } from "./types";

/** Player actions in the workshop (click or key) and the hover notes that explain each piece. */
export function createController(labels: Labels, state: SessionState, flow: Flow, refresh: () => void) {
  const { toast, info } = flow;

  /** One click on whatever is under the pointer. */
  const tap = (t: Target | null) => {
    if (state.done) return;
    match(t ?? {})
      .with({ tool: P.number }, ({ tool }) => flow.useTool(tool))
      .with({ spool: P.string }, ({ spool }) => flow.load(spool))
      .with({ peg: P.string }, ({ peg }) => flow.toggle(peg))
      .with({ action: "antar" }, () => void flow.deliver())
      .with({ action: "urai" }, () => flow.undo())
      .with({ card: true }, () => toast(info().spec.ask, "info"))
      .otherwise(() => undefined);
  };

  /** The note of a tool station: closure stations splice powers or tie the Id loops. */
  const stationNote = (i: number) => {
    const r = info();
    const t = r.tools[i];
    if (!t) return null;
    const s = t.spool ?? "";
    if (r.closure) return fill(t.kind === "gabung" ? labels.noteId : labels.noteSplice, { s, glyph: toolGlyph(t) });
    return fill(toolNote(labels, t.kind), { s, glyph: toolGlyph(t) });
  };

  const pegNote = (peg: string) => {
    const r = info();
    const vars = { name: r.name(peg), id: r.label(peg), act: includes(state.marked, peg) ? labels.actOut : labels.actIn };
    return fill(r.usesA ? labels.notePegA : labels.notePeg, vars);
  };

  /** The long explanation of whatever the pointer reaches. */
  const noteFor = (t: Target): string | null =>
    match(t)
      .with({ tool: P.number }, ({ tool }) => stationNote(tool))
      .with({ spool: P.string }, ({ spool }) => spoolNote(info(), labels, spool))
      .with({ peg: P.string }, ({ peg }) => pegNote(peg))
      .with({ thread: P.string }, ({ thread }) => threadNote(info(), labels, state.work, thread))
      .with({ action: "antar" }, () => labels.noteAntar)
      .with({ action: "urai" }, () => labels.noteUrai)
      .with({ card: true }, () => info().spec.ask)
      .otherwise(() => null);

  const hoverAt = (t: Target | null) => {
    if (sameTarget(t, state.hover) || (!t && !state.hover)) return;
    state.hover = t;
    refresh();
    const note = t && !state.busy && !state.done ? noteFor(t) : null;
    if (note) toast(note, "info");
  };

  return { tap, hoverAt };
}

export type Controller = ReturnType<typeof createController>;
