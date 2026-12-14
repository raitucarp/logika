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
  const { toast, mistake, finish, idle, sync } = flow;
  const finite = (["a", "b"] as const).every((x) => spec[x].kind === "names");

  const verdict = (s: PutusStep, v: Verdict) => {
    if (v !== s.answer) {
      return mistake(fill(labels.verdictWrong, { pick: verdictText(labels, spec, v), why: labels.verdictWhy[s.answer] }), null, null);
    }
    const count = finite ? ` ${fill(labels.countCheck, { na: spec.a.items.length, nb: spec.b.items.length })}` : "";
    void finish(`${s.win}${count}`, null, null, 3);
  };

  const flashOf = (links: Link[]) => ({ a: map(filter(links, { isle: "a" }), "id"), b: map(filter(links, { isle: "b" }), "id"), tone: "good" as const });

  const trace = () => {
    const cur = state.links[state.links.length - 1];
    if (!cur) return;
    const prev = back(spec, cur);
    if (prev === null) {
      const start = cur.isle === "a" ? labels.chainStartA : labels.chainStartB;
      return toast(fill(start, { a: say(labels, cur.id), b: say(labels, cur.id) }), "info");
    }
    state.links = [...state.links, prev];
    state.flash = flashOf(state.links);
    const pair = cur.isle === "a" ? { a: cur.id, b: prev.id } : { a: prev.id, b: cur.id };
    toast(fill(cur.isle === "a" ? labels.chainBackA : labels.chainBackB, { a: say(labels, pair.a), b: say(labels, pair.b) }), "info");
    sync();
  };

  const use = (s: ChainStep, u: "f" | "g") => {
    const a = s.asks[state.ask];
    const { start } = chainOf(spec, a);
    if (!rightUse(start, u)) {
      const where = start === "loop" ? "" : isleName(labels, start);
      return mistake(fill(labels.chainWrong, { a: say(labels, a), start: where }), flashOf(chainOf(spec, a).links), null);
    }
    const p = partner(spec, a, u) ?? "";
    const text = fill(u === "f" ? labels.chainRightF : labels.chainRightG, { a: say(labels, a), p: say(labels, p) });
    if (state.ask + 1 >= s.asks.length) return void finish(`${text} ${labels.chainDone}`, flashOf(chainOf(spec, a).links), null, 3);
    const next = s.asks[state.ask + 1];
    Object.assign(state, { ask: state.ask + 1, links: [{ isle: "a", id: next }], flash: { a: [next], b: [], tone: "good" } });
    toast(`${text} ${fill(labels.introChain, { a: say(labels, next) })}`, "good");
    sync();
  };

  /** A plaque of a verdict or chain step. */
  const press = (id: string) => {
    const s = flow.step();
    if (!idle()) return;
    match(s)
      .with({ kind: "putus" }, (p) => (id.startsWith("verdict:") ? verdict(p, id.slice(8) as Verdict) : undefined))
      .with({ kind: "chain" }, (c) => (id === "trace" ? trace() : id === "use:f" ? use(c, "f") : id === "use:g" ? use(c, "g") : undefined))
      .otherwise(() => undefined);
  };

  return { press };
}

export type Judging = ReturnType<typeof createJudging>;
