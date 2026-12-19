import { findIndex, map, sortBy } from "lodash-es";
import { match, P } from "ts-pattern";
import type { Descent } from "./descend";
import type { Flow } from "./flow";
import { parseFrac, valueOf } from "./frac";
import type { Laying } from "./lay";
import type { Marks } from "./marks";
import type { Pairing } from "./parity";
import { bareCorners, CORNERS, type Verdict } from "./rules";
import type { Scene } from "./scene";
import { sameTarget, type SessionState, type Target, type Tool } from "./state";
import type { Labels } from "./types";

export interface ActionDeps {
  readonly labels: Labels;
  readonly state: SessionState;
  readonly flow: Flow;
  readonly scene: Scene;
  readonly laying: Laying;
  readonly descent: Descent;
  readonly pairing: Pairing;
  readonly marks: Marks;
  readonly onHover: () => void;
}

/** Routes a tapped target, a pressed plaque, a digit key or a cursor step to the right action. */
export function createActions(actionDeps: ActionDeps) {
  const { labels, state, flow, scene, laying, descent, pairing, marks, onHover } = actionDeps;
  const kind = () => flow.step().kind;

  const choose = (index: number) => {
    const step = flow.step();
    if (!flow.idle() || step.kind !== "choice") return;
    if (index === step.answer) return void flow.finish(step.win, null, 3.2);
    flow.mistake(step.why[index] || labels.choiceWrong, null);
  };

  const plaque = (id: string) => {
    scene.layer.plaques?.plaques.find((plaque) => plaque.id === id)?.press();
    const cut = id.indexOf(":");
    const head = id.slice(0, cut);
    const rest = id.slice(cut + 1);
    match(head)
      .with("verdict", () => laying.verdict(rest as Verdict))
      .with("pick", () => descent.plaque(rest === "overlap" ? "overlap" : "bare", bareCorners(state.placed)[0] ?? 1))
      .with("guess", () => descent.guess(rest))
      .with("par", () => match(rest)
        .with("floor", () => pairing.floor())
        .with("panel", () => pairing.panel())
        .otherwise(() => pairing.halve()))
      .with("tool", () => marks.setTool(rest as Tool))
      .with("opt", () => choose(Number(rest)))
      .with("fill", () => marks.gold(null))
      .otherwise(() => undefined);
  };

  const tap = (target: Target | null) => {
    if (!target) return;
    if (target.plaque) return plaque(target.plaque);
    if (target.corner !== undefined) return laying.corner(target.corner);
    if (target.region) return descent.pick(target.region);
    if (target.panel) return pairing.panel();
    if (target.floor) return pairing.floor();
    if (target.mark) return marks.click(target.mark);
    if (target.beam !== undefined) return marks.gold(target.beam);
  };

  /** Digits press the plaques in order; while laying, 1–4 are the corners. */
  const digit = (n: number) => {
    const ids = map(scene.layer.plaques?.plaques ?? [], "id");
    if (n <= ids.length) {
      plaque(ids[n - 1]);
      return true;
    }
    if (kind() !== "lay" || n > 4) return false;
    laying.corner(CORNERS[n - 1]);
    return true;
  };

  /** The arrow keys walk over what the step lets the player touch. */
  const cursor = (direction: 1 | -1) => {
    const options: Target[] = match(kind())
      .with("lay", () => map(CORNERS, (c) => ({ corner: c })))
      .with("descend", () => [{ region: { kind: "overlap" as const } }, ...map(bareCorners(state.placed), (bareCorner) => ({ region: { kind: "bare" as const, corner: bareCorner } }))])
      .with("parity", () => [{ floor: true }, { panel: true }])
      .with(P.union("sort", "least", "fill"), () => map(sortBy(state.marks, (id) => valueOf(parseFrac(id))), (id) => ({ mark: id })))
      .otherwise(() => []);
    if (options.length === 0) return;
    const index = findIndex(options, (target) => sameTarget(target, state.hover));
    state.hover = options[match(index)
      .when(() => index < 0, () => direction > 0 ? 0 : options.length - 1)
      .otherwise(() => (index + direction + options.length) % options.length)];
    onHover();
  };

  return { kind, tap, digit, cursor, plaque };
}

export type Actions = ReturnType<typeof createActions>;
