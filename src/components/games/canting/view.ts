import { constant, fromPairs, map } from "lodash-es";
import { P, match } from "ts-pattern";
import type { Glow } from "./cloth-view";
import { panelOf } from "./content";
import { countStatus } from "./rules";
import type { Scene } from "./scene";
import { clothOf, type SessionState, type Target } from "./state";
import type { Labels, Specification } from "./types";
import type { Status } from "./rules";

interface ColumnSpot {
  column: string;
}

interface RowSpot {
  row: string;
}

interface CellHover {
  target: ColumnSpot & RowSpot;
}

interface ColumnHover {
  target: ColumnSpot;
}

interface RowHover {
  target: RowSpot;
}

const whenPaintingCell = ({ target: { column, row } }: CellHover) => ({ kind: "cell" as const, column, row });
const whenChoosingImage = ({ target: { row } }: RowHover) => ({ kind: "row" as const, row });

/**
 * Brings a built workshop in step with the session state: the dots of the
 * cloth (and of the twin gawangan), the row chips, cut columns, marked
 * rows, faulty columns, the dye, the papan, and what the pointer touches.
 */

/** What the hover glow covers in a step: a cell (painting), a column (inspecting, cutting) or a row (the image). */
export function glowFor(specification: Specification, state: SessionState, target: Target | null): Glow | null {
  if (!target || state.isDone || state.isBusy) return null;
  const kind = specification.steps[state.step].kind;
  const whenChoosingColumn = ({ target: { column } }: ColumnHover) =>
    state.cut.includes(column) ? null : { kind: "col" as const, column };
  return match({ kind, target })
    .with({ kind: "paint", target: { kind: "cell", column: P.string, row: P.string } }, whenPaintingCell)
    .with({ kind: P.union("inspect", "cut"), target: { column: P.string } }, whenChoosingColumn)
    .with({ kind: "image", target: { row: P.string } }, whenChoosingImage)
    .otherwise(constant(null));
}

export function synchronizeScene(
  scene: Scene,
  specification: Specification,
  labels: Labels,
  state: SessionState,
  shouldAnimate: boolean
) {
  const { views, panel, plan } = scene;
  const step = specification.steps[state.step];
  const cloth = clothOf(specification, state.step);
  const [main, twin] = views;
  main.setDots(state.dots, state.fixed, shouldAnimate);
  if (step.kind === "paint" && step.counts) {
    const { counts } = step;
    const createCountStatus = (key: string): [string, Status] => [
      key,
      countStatus(cloth.columns, state.dots, key, counts[key]),
    ];
    main.setChips(fromPairs(map(Object.keys(counts), createCountStatus)));
  }
  main.setFaults(state.found);
  main.setMarks(state.marked);
  main.setCut(state.cut, shouldAnimate);
  main.setDyed(state.isDyed, shouldAnimate);
  twin?.setDots(state.dots, [], false);
  twin?.setDyed(state.isDyed, false);
  panel.show(panelOf(specification, labels, state, plan.panel.characters, plan.panel.isCompact));
  synchronizeHover(scene, specification, state);
}

export function synchronizeHover(scene: Scene, specification: Specification, state: SessionState) {
  const { views, aimCanting, panel } = scene;
  const glow = glowFor(specification, state, state.hover);
  views[0]?.setGlow(glow);
  aimCanting(glow?.kind === "cell" ? (glow.column ?? null) : null, glow?.kind === "cell" ? (glow.row ?? null) : null);
  panel.highlight(state.hover?.kind === "button" ? (state.hover.id ?? null) : null);
}
