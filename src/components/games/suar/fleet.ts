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
export function createFleet(f: Flow, watch: Watch) {
  const { spec, state } = f;

  const launch = () => {
    const free = difference(range(spec.lanes), map(state.boats, "lane"));
    const turn = state.launched % spec.lanes;
    const lane = sortBy(free, (l) => (l - turn + spec.lanes) % spec.lanes)[0];
    if (lane === undefined || state.launched >= spec.boats.length) return;
    const boat: Boat = { id: state.launched, spec: spec.boats[state.launched], lane, phase: "sailing", t: 0, wait: 0, outcome: null, given: null };
    Object.assign(state, { boats: [...state.boats, boat], launched: state.launched + 1, nextIn: spec.gap });
  };

  const advance = (dt: number) => {
    state.clock += dt;
    if (state.done || state.phase !== "watch") return;
    state.nextIn -= dt;
    const busy = some(state.boats, (b) => b.phase !== "leaving");
    if (state.nextIn <= 0 || !busy) launch();
    const events = { arrived: false, gone: 0 };
    forEach(state.boats, (b) =>
      match(b.phase)
        .with("sailing", () => {
          b.t += dt / spec.sail;
          if (b.t < 1) return;
          Object.assign(b, { phase: "waiting", t: 0, wait: 0 });
          events.arrived = true;
        })
        .with("waiting", () => {
          b.wait += dt;
          if (spec.drift && b.wait >= spec.drift) watch.drift(b);
        })
        .with("leaving", () => {
          b.t += dt / LEAVE;
          if (b.t >= 1) events.gone += 1;
        })
        .exhaustive()
    );
    if (!events.arrived && !events.gone) return;
    Object.assign(state, { boats: filter(state.boats, (b) => b.phase !== "leaving" || b.t < 1), resolved: state.resolved + events.gone });
    f.changed();
    f.checkEnd();
  };

  return { advance };
}

export type Fleet = ReturnType<typeof createFleet>;
