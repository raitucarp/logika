import { includes } from "lodash-es";
import { P, match } from "ts-pattern";
import type { Flow } from "./flow";
import { toolGlyph } from "./order";
import { sameTarget, type SessionState, type Target } from "./state";
import { fill, spoolNote, threadNote, toolNote } from "./text";
import type { Labels } from "./types";

/** Player actions in the workshop (click or key) and the hover notes that explain each piece. */
export function createController(labels: Labels, state: SessionState, flow: Flow, refresh: () => void) {
  const { noteId, noteSplice, actOut, actIn, notePegA, notePeg, noteAntar, noteUrai } = labels;
  const { toast, info, useTool, load, toggle, deliver, undo } = flow;

  /** One click on whatever is under the pointer. */
  const tap = (target: Target | null) => {
    if (state.isDone) return;
    match(target ?? {})
      .with({ tool: P.number }, ({ tool }) => useTool(tool))
      .with({ spool: P.string }, ({ spool }) => load(spool))
      .with({ peg: P.string }, ({ peg }) => toggle(peg))
      .with({ action: "antar" }, () => void deliver())
      .with({ action: "urai" }, () => undo())
      .with({ card: true }, () => toast(info().spec.ask, "info"))
      .otherwise(() => undefined);
  };

  /** The note of a tool station: closure stations splice powers or tie the Id loops. */
  const stationNote = (index: number) => {
    const order = info();
    const tool = order.tools[index];
    if (!tool) return null;
    const spool = tool.spool ?? "";
    if (order.isClosure) return fill(tool.kind === "gabung" ? noteId : noteSplice, { s: spool, glyph: toolGlyph(tool) });
    return fill(toolNote(labels, tool.kind), { s: spool, glyph: toolGlyph(tool) });
  };

  const pegNote = (peg: string) => {
    const order = info();
    const vars = { name: order.name(peg), id: order.label(peg), act: includes(state.marked, peg) ? actOut : actIn };
    return fill(order.isUsingA ? notePegA : notePeg, vars);
  };

  /** The long explanation of whatever the pointer reaches. */
  const noteFor = (target: Target): string | null =>
    match(target)
      .with({ tool: P.number }, ({ tool }) => stationNote(tool))
      .with({ spool: P.string }, ({ spool }) => spoolNote(info(), labels, spool))
      .with({ peg: P.string }, ({ peg }) => pegNote(peg))
      .with({ thread: P.string }, ({ thread }) => threadNote(info(), labels, state.work, thread))
      .with({ action: "antar" }, () => noteAntar)
      .with({ action: "urai" }, () => noteUrai)
      .with({ card: true }, () => info().spec.ask)
      .otherwise(() => null);

  const hoverAt = (target: Target | null) => {
    if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
    state.hover = target;
    refresh();
    const note = target && !state.isBusy && !state.isDone ? noteFor(target) : null;
    if (note) toast(note, "info");
  };

  return { tap, hoverAt };
}

export type Controller = ReturnType<typeof createController>;
