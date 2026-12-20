import { P, match } from "ts-pattern";
import type { Actions } from "./actions";
import type { Flow } from "./flow";
import { badgeOf } from "./layout";
import { sameTarget, type Target } from "./state";
import { domainText, fill } from "./text";
import { constant } from "lodash-es";

interface WhenButtonTappedInput {
  button: string;
}

interface WhenTabTappedInput {
  tab: number;
}

interface WhenStationTappedInput {
  station: string;
}

interface WhenPotTappedInput {
  pot: string;
}

/** Clicks on whatever is under the pointer, and the hover notes that explain each piece. */
export function createController(flow: Flow, action: Actions) {
  const { choose, addStation, potList } = action;
  const { labels, state, stations, toast, title, view } = flow;

  const tap = (target: Target | null) => {
    if (state.isDone) return;
    const whenButtonTapped = ({ button }: WhenButtonTappedInput) => action.button(button);
    const whenTabTapped = ({ tab }: WhenTabTappedInput) => choose(tab);
    const whenStationTapped = ({ station }: WhenStationTappedInput) => addStation(station);
    const whenPotTapped = ({ pot }: WhenPotTappedInput) => action.pot(pot);
    const whenHouse = () => toast(labels.noteHouse, "info");
    match(target ?? {})
      .with({ button: P.string }, whenButtonTapped)
      .with({ tab: P.number }, whenTabTapped)
      .with({ station: P.string }, whenStationTapped)
      .with({ pot: P.string }, whenPotTapped)
      .with({ house: true }, whenHouse)
      .otherwise(constant(undefined));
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
      .with("send", constant(labels.noteSend))
      .with("clear", constant(labels.noteClear))
      .with("refuse", constant(labels.noteRefuse))
      .with("yes", constant(labels.noteYes))
      .with("no", constant(labels.noteNo))
      .otherwise(constant(null));

  const noteFor = (target: Target): string | null => {
    const whenStationNote = ({ station }: WhenStationTappedInput) => stationNote(station);
    const whenPotNote = ({ pot }: WhenPotTappedInput) => fill(labels.notePot, { p: pot, list: potList(pot) });
    const whenTabNote = ({ tab }: WhenTabTappedInput) => {
      const run = state.runs[tab];
      return run ? fill(labels.noteTab, { n: tab + 1, title: title(run) }) : null;
    };
    const whenButtonNote = ({ button }: WhenButtonTappedInput) => buttonNote(button);
    return match(target)
      .with({ station: P.string }, whenStationNote)
      .with({ pot: P.string }, whenPotNote)
      .with({ tab: P.number }, whenTabNote)
      .with({ button: P.string }, whenButtonNote)
      .with({ house: true }, constant(labels.noteHouse))
      .otherwise(constant(null));
  };

  const hoverAt = (target: Target | null) => {
    if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
    state.hover = target;
    view.synchronizeHover();
    const note = target && !state.isDone ? noteFor(target) : null;
    if (note) flow.note(note);
  };

  return { tap, hoverAt };
}

export type Controller = ReturnType<typeof createController>;
