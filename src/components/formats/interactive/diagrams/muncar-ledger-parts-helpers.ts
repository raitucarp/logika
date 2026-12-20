import { map } from "lodash-es";
import { NATS, RABU_SLIP } from "@/components/assembly3d/sculpt-muncar-example";
import { INK, NO_OUTLINE, washOf } from "./inks";

export const FLOORTONE = washOf(INK.soft, 8);

/** Board geometry: peg (m, k) at (px(m), py(k)), masuk to the right and keluar up. */
export const STEP = 6.4;

export const NUMBER_LABEL = { textAnchor: "middle", fontWeight: "bold", stroke: NO_OUTLINE } as const;

export const createPeg = (nat: number) => {
  const createSlipPeg = (otherNat: number) => ({ cratesIn: otherNat, cratesOut: nat });
  return map(NATS, createSlipPeg);
};

export const CRATES = {
  crate: { width: 8, height: 3.6, rx: 0.6, stroke: NO_OUTLINE },
  slipLabel: { x: 90, y: 83, content: `⟨${RABU_SLIP.masuk}, ${RABU_SLIP.keluar}⟩`, size: 4 },
} as const;

export const CLASS_LINE = {
  line: { strokeWidth: "1.6", strokeLinecap: "round" },
  start: { r: 2.4, fill: "none", strokeWidth: "0.8" },
} as const;
