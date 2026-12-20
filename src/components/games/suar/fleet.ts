import { difference, filter, forEach, map, range, some, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import type { Boat } from "./state";
import type { Watch } from "./watch";

/** Seconds a boat takes to leave (on, home, or onto the rocks). */
const LEAVE = 2.6;

/**
 * The boats of the night, advanced every frame: launched one after another
 * into free channels (at once when the water is empty, so nobody waits for
 * nothing), sailing slowly up to the answer line, waiting there for the
 * lamp (in a storm only for a while), then leaving; when the last has
 * left, the night is over.
 */
export function createFleet(flow: Flow, watch: Watch) {
  const { specification, state, changed, checkEnd } = flow;

  const launch = () => {
    const free = difference(range(specification.lanes), map(state.boats, "lane"));
    const turn = state.launched % specification.lanes;
    const measureLaneTurn = (freeLane: number) => (freeLane - turn + specification.lanes) % specification.lanes;
    const lane = sortBy(free, measureLaneTurn)[0];
    if (lane === undefined || state.launched >= specification.boats.length) return;
    const boat: Boat = {
      id: state.launched,
      specification: specification.boats[state.launched],
      lane,
      phase: "sailing",
      progress: 0,
      wait: 0,
      outcome: null,
      given: null,
    };
    Object.assign(state, { boats: [...state.boats, boat], launched: state.launched + 1, nextIn: specification.gap });
  };

  const advance = (deltaSeconds: number) => {
    state.clock += deltaSeconds;
    if (state.isDone || state.phase !== "watch") return;
    state.nextIn -= deltaSeconds;
    const isNotLeaving = ({ phase }: Boat) => phase !== "leaving";
    const isBusy = some(state.boats, isNotLeaving);
    if (state.nextIn <= 0 || !isBusy) launch();
    const events = { hasArrived: false, gone: 0 };
    const advanceBoat = (boat: Boat) => {
      const whenSailing = () => {
        boat.progress += deltaSeconds / specification.sail;
        if (boat.progress < 1) return;
        Object.assign(boat, { phase: "waiting", progress: 0, wait: 0 });
        events.hasArrived = true;
      };
      const whenWaiting = () => {
        boat.wait += deltaSeconds;
        if (specification.drift && boat.wait >= specification.drift) watch.drift(boat);
      };
      const whenLeaving = () => {
        boat.progress += deltaSeconds / LEAVE;
        if (boat.progress >= 1) events.gone += 1;
      };
      return match(boat.phase)
        .with("sailing", whenSailing)
        .with("waiting", whenWaiting)
        .with("leaving", whenLeaving)
        .exhaustive();
    };
    forEach(state.boats, advanceBoat);
    if (!events.hasArrived && !events.gone) return;
    const isNotLeavingOrProgressBelowOne = ({ phase, progress }: Boat) => phase !== "leaving" || progress < 1;
    Object.assign(state, {
      boats: filter(state.boats, isNotLeavingOrProgressBelowOne),
      resolved: state.resolved + events.gone,
    });
    changed();
    checkEnd();
  };

  return { advance };
}

export type Fleet = ReturnType<typeof createFleet>;
