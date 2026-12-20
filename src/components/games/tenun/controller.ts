import { constant, includes } from "lodash-es";
import { P, match } from "ts-pattern";
import type { Flow } from "./flow";
import { toolGlyph } from "./order";
import { sameTarget, type SessionState, type Target } from "./state";
import { spoolNote, threadNote } from "./text";
import { fill, toolNote } from "./peg-text";
import type { Labels } from "./types";

interface WhenToolTappedInput {
  tool: number;
}

interface WhenSpoolTappedInput {
  spool: string;
}

interface WhenPegTappedInput {
  peg: string;
}

interface WhenWithThreadInput {
  thread: string;
}

/** Player actions in the workshop (click or key) and the hover notes that explain each piece. */
export function createController(labels: Labels, state: SessionState, flow: Flow, refresh: VoidFunction) {
  const { noteId, noteSplice, actionOut, actionIn, noteMarkedPeg, notePeg, noteAntar, noteUrai } = labels;
  const { toast, information, chooseTool, load, toggle, deliver, undo } = flow;

  /** One click on whatever is under the pointer. */
  const tap = (target: Target | null) => {
    if (state.isDone) return;
    const whenToolTapped = ({ tool }: WhenToolTappedInput) => chooseTool(tool);
    const whenSpoolTapped = ({ spool }: WhenSpoolTappedInput) => load(spool);
    const whenPegTapped = ({ peg }: WhenPegTappedInput) => toggle(peg);
    const whenAntar = () => void deliver();
    const whenUrai = () => undo();
    const whenCardTapped = () => toast(information().specification.ask, "info");
    match(target ?? {})
      .with({ tool: P.number }, whenToolTapped)
      .with({ spool: P.string }, whenSpoolTapped)
      .with({ peg: P.string }, whenPegTapped)
      .with({ action: "antar" }, whenAntar)
      .with({ action: "urai" }, whenUrai)
      .with({ card: true }, whenCardTapped)
      .otherwise(constant(undefined));
  };

  /** The note of a tool station: closure stations splice powers or tie the Id loops. */
  const stationNote = (index: number) => {
    const order = information();
    const tool = order.tools[index];
    if (!tool) return null;
    const spool = tool.spool ?? "";
    if (order.isClosure)
      return fill(tool.kind === "gabung" ? noteId : noteSplice, { s: spool, glyph: toolGlyph(tool) });
    return fill(toolNote(labels, tool.kind), { s: spool, glyph: toolGlyph(tool) });
  };

  const pegNote = (peg: string) => {
    const order = information();
    const variables = {
      name: order.name(peg),
      id: order.label(peg),
      act: includes(state.marked, peg) ? actionOut : actionIn,
    };
    return fill(order.isUsingMarkedSet ? noteMarkedPeg : notePeg, variables);
  };

  /** The long explanation of whatever the pointer reaches. */
  const noteFor = (target: Target): string | null => {
    const whenToolHovered = ({ tool }: WhenToolTappedInput) => stationNote(tool);
    const whenSpoolHovered = ({ spool }: WhenSpoolTappedInput) => spoolNote(information(), labels, spool);
    const whenPegHovered = ({ peg }: WhenPegTappedInput) => pegNote(peg);
    const whenWithThread = ({ thread }: WhenWithThreadInput) => threadNote(information(), labels, state.work, thread);
    const whenCardHovered = () => information().specification.ask;
    return match(target)
      .with({ tool: P.number }, whenToolHovered)
      .with({ spool: P.string }, whenSpoolHovered)
      .with({ peg: P.string }, whenPegHovered)
      .with({ thread: P.string }, whenWithThread)
      .with({ action: "antar" }, constant(noteAntar))
      .with({ action: "urai" }, constant(noteUrai))
      .with({ card: true }, whenCardHovered)
      .otherwise(constant(null));
  };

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
