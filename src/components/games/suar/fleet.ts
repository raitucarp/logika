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
  const { spec, state, changed, checkEnd } = flow;

  const launch = () => {
    const free = difference(range(spec.lanes), map(state.boats, "lane"));
    const turn = state.launched % spec.lanes;
    const lane = sortBy(free, (l) => (l - turn + spec.lanes) % spec.lanes)[0];
    if (lane === undefined || state.launched >= spec.boats.length) return;
    const boat: Boat = { id: state.launched, spec: spec.boats[state.launched], lane, phase: "sailing", t: 0, wait: 0, outcome: null, given: null };
    Object.assign(state, { boats: [...state.boats, boat], launched: state.launched + 1, nextIn: spec.gap });
  };

  const advance = (deltaSeconds: number) => {
    state.clock += deltaSeconds;
    if (state.isDone || state.phase !== "watch") return;
    state.nextIn -= deltaSeconds;
    const isBusy = some(state.boats, ({ phase }) => phase !== "leaving");
    if (state.nextIn <= 0 || !isBusy) launch();
    const events = { hasArrived: false, gone: 0 };
    forEach(state.boats, (boat) =>
      match(boat.phase)
        .with("sailing", () => {
          boat.t += deltaSeconds / spec.sail;
          if (boat.t < 1) return;
          Object.assign(boat, { phase: "waiting", t: 0, wait: 0 });
          events.hasArrived = true;
        })
        .with("waiting", () => {
          boat.wait += deltaSeconds;
          if (spec.drift && boat.wait >= spec.drift) watch.drift(boat);
        })
        .with("leaving", () => {
          boat.t += deltaSeconds / LEAVE;
          if (boat.t >= 1) events.gone += 1;
        })
        .exhaustive()
    );
    if (!events.hasArrived && !events.gone) return;
    Object.assign(state, { boats: filter(state.boats, ({ phase, t }) => phase !== "leaving" || t < 1), resolved: state.resolved + events.gone });
    changed();
    checkEnd();
  };

  return { advance };
}

export type Fleet = ReturnType<typeof createFleet>;
