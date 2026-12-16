import { findIndex, map, sortBy } from "lodash-es";
import { match, P } from "ts-pattern";
import type { Descent } from "./descend";
import type { Flow } from "./flow";
import { parseFrac, valueOf } from "./frac";
import type { Laying } from "./lay";
import type { Marks } from "./marks";
import type { Pairing } from "./parity";
import { bareCorners, CORNERS, type Corner, type Verdict } from "./rules";
import type { Scene } from "./scene";
import { sameTarget, type SessionState, type Target, type Tool } from "./state";
import type { Labels } from "./types";

export interface ActionDeps {
  labels: Labels;
  state: SessionState;
  flow: Flow;
  scene: Scene;
  laying: Laying;
  descent: Descent;
  pairing: Pairing;
  marks: Marks;
  onHover: () => void;
}

/** Routes a tapped target, a pressed plaque, a digit key or a cursor step to the right action. */
export function createActions(d: ActionDeps) {
  const { labels, state, flow, scene, laying, descent, pairing, marks } = d;
  const kind = () => flow.step().kind;

  const choose = (i: number) => {
    const s = flow.step();
    if (!flow.idle() || s.kind !== "choice") return;
    if (i === s.answer) return void flow.finish(s.win, null, 3.2);
    flow.mistake(s.why[i] || labels.choiceWrong, null);
  };

  const plaque = (id: string) => {
    scene.layer.plaques?.plaques.find((p) => p.id === id)?.press();
    const cut = id.indexOf(":");
    const head = id.slice(0, cut);
    const rest = id.slice(cut + 1);
    match(head)
      .with("verdict", () => laying.verdict(rest as Verdict))
      .with("pick", () => descent.plaque(rest === "overlap" ? "overlap" : "bare", bareCorners(state.placed)[0] ?? 1))
      .with("guess", () => descent.guess(rest))
      .with("par", () => (rest === "floor" ? pairing.floor() : rest === "panel" ? pairing.panel() : pairing.halve()))
      .with("tool", () => marks.setTool(rest as Tool))
      .with("opt", () => choose(Number(rest)))
      .with("fill", () => marks.gold(null))
      .otherwise(() => undefined);
  };

  const tap = (t: Target | null) => {
    if (!t) return;
    if (t.plaque) return plaque(t.plaque);
    if (t.corner !== undefined) return laying.corner(t.corner);
    if (t.region) return descent.pick(t.region);
    if (t.panel) return pairing.panel();
    if (t.floor) return pairing.floor();
    if (t.mark) return marks.click(t.mark);
    if (t.beam !== undefined) return marks.gold(t.beam);
  };

  /** Digits press the plaques in order; while laying, 1–4 are the corners. */
  const digit = (n: number) => {
    const ids = map(scene.layer.plaques?.plaques ?? [], "id");
    if (n <= ids.length) {
      plaque(ids[n - 1]);
      return true;
    }
    if (kind() !== "lay" || n > 4) return false;
    laying.corner((n - 1) as Corner);
    return true;
  };

  /** The arrow keys walk over what the step lets the player touch. */
  const cursor = (dir: 1 | -1) => {
    const options: Target[] = match(kind())
      .with("lay", () => map(CORNERS, (c) => ({ corner: c })))
      .with("descend", () => [{ region: { kind: "overlap" as const } }, ...map(bareCorners(state.placed), (c) => ({ region: { kind: "bare" as const, corner: c } }))])
      .with("parity", () => [{ floor: true }, { panel: true }])
      .with(P.union("sort", "least", "fill"), () => map(sortBy(state.marks, (id) => valueOf(parseFrac(id))), (id) => ({ mark: id })))
      .otherwise(() => []);
    if (options.length === 0) return;
    const i = findIndex(options, (o) => sameTarget(o, state.hover));
    state.hover = options[i < 0 ? (dir > 0 ? 0 : options.length - 1) : (i + dir + options.length) % options.length];
    d.onHover();
  };

  return { kind, tap, digit, cursor, plaque };
}

export type Actions = ReturnType<typeof createActions>;
