import { map } from "lodash-es";
import { makeBlock } from "../engine";
import type { GamePalette } from "../engine";
import { boardSize } from "./layout";
import { PINE } from "./pegboard-types";
import type { BoardSpecification } from "./types";

/** The wooden top of a pegboard, its dark rim and its two woven bands. */
export const makePegboardBase = (board: BoardSpecification, { ink, soga }: GamePalette, scale: number) => {
  const size = boardSize(board);
  const trim = makeBlock(
    size.width * scale + 0.22,
    0.12,
    size.depth * scale + 0.22,
    { color: ink, halftone: 0.3 },
    0.1
  );
  trim.position.y = -0.3;
  const top = makeBlock(size.width * scale, 0.16, size.depth * scale, { color: PINE, halftone: 0.3 }, 0.08);
  top.position.y = -0.18;
  const createBand = (side: number) => {
    const band = makeBlock(size.width * scale * 0.92, 0.02, 0.08, { color: soga, halftone: 0.2 }, 0.02);
    band.position.set(0, -0.02, (side * size.depth * scale) / 2.25);
    return band;
  };
  const bands = map([-1, 1], createBand);
  return [trim, top, ...bands];
};
