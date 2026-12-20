import { map } from "lodash-es";
import { UP, type ScreenBox, type Shape } from "./look";
import { type FrameLook } from "./plan-frame";
import { clothOf, type SessionState } from "./state";
import type { ClothSpecification, Specification } from "./types";

export const SCALES = [0.8, 0.9, 1, 1.1, 1.2, 1.35, 1.5, 1.65, 1.8, 2, 2.2, 2.4, 2.7, 3, 3.4];

/** Characters per papan line on wide canvases, and papan widths (times the gawangan's) on tall ones. */
export const WIDE_CHARACTERS = [24, 30, 38, 48];

export const TALL_WIDTH = [1, 1.2, 1.45, 1.75];

export const union = (boxes: ScreenBox[]): ScreenBox => ({
  screenX0: Math.min(...map(boxes, "screenX0")),
  screenX1: Math.max(...map(boxes, "screenX1")),
  screenY0: Math.min(...map(boxes, "screenY0")),
  screenY1: Math.max(...map(boxes, "screenY1")),
});

/** The cloths of a step: the main gawangan, and the twin of a question that hangs one. */
export function clothsOf(
  specification: Specification,
  step: number
): { cloth: ClothSpecification; counts: Record<string, number> | null }[] {
  const stepSpecification = specification.steps[step];
  const main = clothOf(specification, step);
  const counts = stepSpecification.kind === "paint" && stepSpecification.counts ? stepSpecification.counts : null;
  const twin =
    stepSpecification.kind === "ask" && stepSpecification.twin
      ? [
          {
            cloth: { columns: main.columns, rows: stepSpecification.twin.rows, sign: stepSpecification.twin.sign },
            counts: null,
          },
        ]
      : [];
  return [{ cloth: main, counts }, ...twin];
}

export const floorY = ({ extent }: FrameLook) => -extent.screenY0 / UP + 0.2;

/** Cell scales a step may use: cells are tapped while painting and reading, so only questions on tall canvases may shrink them. */
export const cellScales = ({ steps }: Specification, { step }: SessionState, shape: Shape) =>
  shape !== "wide" && steps[step].kind === "ask" ? [1, 0.8, 0.6] : [1];
