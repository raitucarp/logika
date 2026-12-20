import { constant, filter, map } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { back, chainOf, partner, rightUse, type Link } from "./rules";
import type { SessionState } from "./state";
import { fill, isleName, say, verdictText } from "./text";
import type { ChainStep, Labels, PutusStep, Specification, Verdict } from "./types";

type IsNamesInput = "first" | "second";

type ChosenPlan = "f" | "g";

/**
 * The verdict and the bonus chains. With both plans in hand Om Yusuf names
 * the fleets the same size by the Schröder–Bernstein theorem (trusted here,
 * proven later); with one plan only, the fleets compare by ≺. Finite fleets
 * are also counted, as a check only. In the bonus the player walks a
 * Ternate boat's chain backwards (who is moored at this berth?) until a berth
 * is empty, then picks the partner the chain's start dictates.
 */
export function createJudging(specification: Specification, labels: Labels, state: SessionState, flow: Flow) {
  const {
    verdictWrong,
    verdictWhy,
    countCheck,
    chainStartFirst,
    chainStartSecond,
    chainBackFirst,
    chainBackSecond,
    chainWrong,
    chainRightForward,
    chainRightBackward,
    chainDone,
    introChain,
  } = labels;
  const { first, second } = specification;
  const { toast, mistake, finish, idle, synchronize } = flow;
  const isNames = (x: IsNamesInput) => specification[x].kind === "names";
  const areBothFinite = (["first", "second"] as const).every(isNames);

  const verdict = ({ answer, win }: PutusStep, verdict: Verdict) => {
    if (verdict !== answer) {
      return mistake(
        fill(verdictWrong, { pick: verdictText(labels, specification, verdict), why: verdictWhy[answer] }),
        null,
        null
      );
    }
    const count = areBothFinite ? ` ${fill(countCheck, { na: first.items.length, nb: second.items.length })}` : "";
    void finish(`${win}${count}`, null, null, 3);
  };

  const flashOf = (links: Link[]) => ({
    first: map(filter(links, { isle: "first" }), "id"),
    second: map(filter(links, { isle: "second" }), "id"),
    tone: "good" as const,
  });

  const trace = () => {
    const current = state.links[state.links.length - 1];
    if (!current) return;
    const previous = back(specification, current);
    if (previous === null) {
      const start = current.isle === "first" ? chainStartFirst : chainStartSecond;
      return toast(fill(start, { a: say(labels, current.id), b: say(labels, current.id) }), "info");
    }
    state.links = [...state.links, previous];
    state.flash = flashOf(state.links);
    const pair =
      current.isle === "first"
        ? { first: current.id, second: previous.id }
        : { first: previous.id, second: current.id };
    toast(
      fill(current.isle === "first" ? chainBackFirst : chainBackSecond, {
        a: say(labels, pair.first),
        b: say(labels, pair.second),
      }),
      "info"
    );
    synchronize();
  };

  const applyMapping = ({ asks }: ChainStep, chosenPlan: ChosenPlan) => {
    const ask = asks[state.ask];
    const { start } = chainOf(specification, ask);
    if (!rightUse(start, chosenPlan)) {
      const where = start === "loop" ? "" : isleName(labels, start);
      return mistake(
        fill(chainWrong, { a: say(labels, ask), start: where }),
        flashOf(chainOf(specification, ask).links),
        null
      );
    }
    const partnerId = partner(specification, ask, chosenPlan) ?? "";
    const text = fill(chosenPlan === "f" ? chainRightForward : chainRightBackward, {
      a: say(labels, ask),
      p: say(labels, partnerId),
    });
    if (state.ask + 1 >= asks.length)
      return void finish(`${text} ${chainDone}`, flashOf(chainOf(specification, ask).links), null, 3);
    const next = asks[state.ask + 1];
    Object.assign(state, {
      ask: state.ask + 1,
      links: [{ isle: "first", id: next }],
      flash: { first: [next], second: [], tone: "good" },
    });
    toast(`${text} ${fill(introChain, { a: say(labels, next) })}`, "good");
    synchronize();
  };

  /** A plaque of a verdict or chain step. */
  const press = (id: string) => {
    const step = flow.step();
    if (!idle()) return;
    const whenPutus = (putusStep: PutusStep) =>
      id.startsWith("verdict:") ? verdict(putusStep, id.slice(8) as Verdict) : undefined;
    const whenChain = (chainStep: ChainStep) => {
      const whenTrace = () => trace();
      const whenForwardRule = () => applyMapping(chainStep, "f");
      const whenBackwardRule = () => applyMapping(chainStep, "g");
      return match(id)
        .with("trace", whenTrace)
        .with("use:f", whenForwardRule)
        .with("use:g", whenBackwardRule)
        .otherwise(constant(undefined));
    };
    match(step).with({ kind: "putus" }, whenPutus).with({ kind: "chain" }, whenChain).otherwise(constant(undefined));
  };

  return { press };
}

export type Judging = ReturnType<typeof createJudging>;
