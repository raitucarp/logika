import { P, match } from "ts-pattern";
import type { Actions } from "./actions";
import type { Flow } from "./flow";
import { badgeOf } from "./layout";
import { sameTarget, type Target } from "./state";
import { domainText, fill } from "./text";

/** Clicks on whatever is under the pointer, and the hover notes that explain each piece. */
export function createController(flow: Flow, act: Actions) {
  const { choose, addStation, potList } = act;
  const { labels, state, stations, toast, title, view } = flow;

  const tap = (target: Target | null) => {
    if (state.isDone) return;
    match(target ?? {})
      .with({ button: P.string }, ({ button }) => act.button(button))
      .with({ tab: P.number }, ({ tab }) => choose(tab))
      .with({ station: P.string }, ({ station }) => addStation(station))
      .with({ pot: P.string }, ({ pot }) => act.pot(pot))
      .with({ house: true }, () => toast(labels.noteHouse, "info"))
      .otherwise(() => undefined);
  };

  const stationNote = (id: string) => {
    const station = stations[id];
    if (!station) return null;
    return station.sealed
      ? fill(labels.noteSealed, { name: station.name, badge: badgeOf(labels, station) })
      : fill(labels.noteStation, { name: station.name, note: station.note, dom: domainText(labels, stations, id) });
  };

  const buttonNote = (id: string) =>
    match(id)
      .with("send", () => labels.noteSend)
      .with("clear", () => labels.noteClear)
      .with("refuse", () => labels.noteRefuse)
      .with("yes", () => labels.noteYes)
      .with("no", () => labels.noteNo)
      .otherwise(() => null);

  const noteFor = (target: Target): string | null =>
    match(target)
      .with({ station: P.string }, ({ station }) => stationNote(station))
      .with({ pot: P.string }, ({ pot }) => fill(labels.notePot, { p: pot, list: potList(pot) }))
      .with({ tab: P.number }, ({ tab }) => {
        const run = state.runs[tab];
        return run ? fill(labels.noteTab, { n: tab + 1, title: title(run) }) : null;
      })
      .with({ button: P.string }, ({ button }) => buttonNote(button))
      .with({ house: true }, () => labels.noteHouse)
      .otherwise(() => null);

  const hoverAt = (target: Target | null) => {
    if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
    state.hover = target;
    view.syncHover();
    const note = target && !state.isDone ? noteFor(target) : null;
    if (note) flow.note(note);
  };

  return { tap, hoverAt };
}

export type Controller = ReturnType<typeof createController>;
