import { P, match } from "ts-pattern";
import type { Actions } from "./actions";
import type { Flow } from "./flow";
import { badgeOf } from "./layout";
import { sameTarget, type Target } from "./state";
import { domainText, fill } from "./text";

/** Clicks on whatever is under the pointer, and the hover notes that explain each piece. */
export function createController(f: Flow, act: Actions) {
  const { labels, state, stations } = f;

  const tap = (t: Target | null) => {
    if (state.done) return;
    match(t ?? {})
      .with({ button: P.string }, ({ button }) => act.button(button))
      .with({ tab: P.number }, ({ tab }) => act.choose(tab))
      .with({ station: P.string }, ({ station }) => act.addStation(station))
      .with({ pot: P.string }, ({ pot }) => act.pot(pot))
      .with({ house: true }, () => f.toast(labels.noteHouse, "info"))
      .otherwise(() => undefined);
  };

  const stationNote = (id: string) => {
    const st = stations[id];
    if (!st) return null;
    return st.sealed
      ? fill(labels.noteSealed, { name: st.name, badge: badgeOf(labels, st) })
      : fill(labels.noteStation, { name: st.name, note: st.note, dom: domainText(labels, stations, id) });
  };

  const buttonNote = (id: string) =>
    match(id)
      .with("send", () => labels.noteSend)
      .with("clear", () => labels.noteClear)
      .with("refuse", () => labels.noteRefuse)
      .with("yes", () => labels.noteYes)
      .with("no", () => labels.noteNo)
      .otherwise(() => null);

  const noteFor = (t: Target): string | null =>
    match(t)
      .with({ station: P.string }, ({ station }) => stationNote(station))
      .with({ pot: P.string }, ({ pot }) => fill(labels.notePot, { p: pot, list: act.potList(pot) }))
      .with({ tab: P.number }, ({ tab }) => {
        const r = state.runs[tab];
        return r ? fill(labels.noteTab, { n: tab + 1, title: f.title(r) }) : null;
      })
      .with({ button: P.string }, ({ button }) => buttonNote(button))
      .with({ house: true }, () => labels.noteHouse)
      .otherwise(() => null);

  const hoverAt = (t: Target | null) => {
    if (sameTarget(t, state.hover) || (!t && !state.hover)) return;
    state.hover = t;
    f.view.syncHover();
    const note = t && !state.done ? noteFor(t) : null;
    if (note) f.note(note);
  };

  return { tap, hoverAt };
}

export type Controller = ReturnType<typeof createController>;
