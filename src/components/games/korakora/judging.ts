import { filter, map } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { back, chainOf, partner, rightUse, type Link } from "./rules";
import type { SessionState } from "./state";
import { fill, isleName, say, verdictText } from "./text";
import type { ChainStep, Labels, PutusStep, Spec, Verdict } from "./types";

/**
 * The verdict and the bonus chains. With both plans in hand Om Yusuf names
 * the fleets the same size by the Schröder–Bernstein theorem (trusted here,
 * proven later); with one plan only, the fleets compare by ≺. Finite fleets
 * are also counted, as a check only. In the bonus the player walks a
 * Ternate boat's chain backwards (who is moored at this berth?) until a berth
 * is empty, then picks the partner the chain's start dictates.
 */
export function createJudging(spec: Spec, labels: Labels, state: SessionState, flow: Flow) {
  const { verdictWrong, verdictWhy, countCheck, chainStartA, chainStartB, chainBackA, chainBackB, chainWrong, chainRightF, chainRightG, chainDone, introChain } = labels;
  const { a, b } = spec;
  const { toast, mistake, finish, idle, sync } = flow;
  const areBothFinite = (["a", "b"] as const).every((x) => spec[x].kind === "names");

  const verdict = ({ answer, win }: PutusStep, verdict: Verdict) => {
    if (verdict !== answer) {
      return mistake(fill(verdictWrong, { pick: verdictText(labels, spec, verdict), why: verdictWhy[answer] }), null, null);
    }
    const count = areBothFinite ? ` ${fill(countCheck, { na: a.items.length, nb: b.items.length })}` : "";
    void finish(`${win}${count}`, null, null, 3);
  };

  const flashOf = (links: Link[]) => ({ a: map(filter(links, { isle: "a" }), "id"), b: map(filter(links, { isle: "b" }), "id"), tone: "good" as const });

  const trace = () => {
    const current = state.links[state.links.length - 1];
    if (!current) return;
    const previous = back(spec, current);
    if (previous === null) {
      const start = current.isle === "a" ? chainStartA : chainStartB;
      return toast(fill(start, { a: say(labels, current.id), b: say(labels, current.id) }), "info");
    }
    state.links = [...state.links, previous];
    state.flash = flashOf(state.links);
    const pair = current.isle === "a" ? { a: current.id, b: previous.id } : { a: previous.id, b: current.id };
    toast(fill(current.isle === "a" ? chainBackA : chainBackB, { a: say(labels, pair.a), b: say(labels, pair.b) }), "info");
    sync();
  };

  const use = ({ asks }: ChainStep, u: "f" | "g") => {
    const ask = asks[state.ask];
    const { start } = chainOf(spec, ask);
    if (!rightUse(start, u)) {
      const where = start === "loop" ? "" : isleName(labels, start);
      return mistake(fill(chainWrong, { a: say(labels, ask), start: where }), flashOf(chainOf(spec, ask).links), null);
    }
    const p = partner(spec, ask, u) ?? "";
    const text = fill(u === "f" ? chainRightF : chainRightG, { a: say(labels, ask), p: say(labels, p) });
    if (state.ask + 1 >= asks.length) return void finish(`${text} ${chainDone}`, flashOf(chainOf(spec, ask).links), null, 3);
    const next = asks[state.ask + 1];
    Object.assign(state, { ask: state.ask + 1, links: [{ isle: "a", id: next }], flash: { a: [next], b: [], tone: "good" } });
    toast(`${text} ${fill(introChain, { a: say(labels, next) })}`, "good");
    sync();
  };

  /** A plaque of a verdict or chain step. */
  const press = (id: string) => {
    const step = flow.step();
    if (!idle()) return;
    match(step)
      .with({ kind: "putus" }, (putusStep) => (id.startsWith("verdict:") ? verdict(putusStep, id.slice(8) as Verdict) : undefined))
      .with({ kind: "chain" }, (chainStep) => match(id)
        .with("trace", () => trace())
        .with("use:f", () => use(chainStep, "f"))
        .with("use:g", () => use(chainStep, "g"))
        .otherwise(() => undefined))
      .otherwise(() => undefined);
  };

  return { press };
}

export type Judging = ReturnType<typeof createJudging>;
