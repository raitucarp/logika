import { find, head } from "lodash-es";
import type { InverseChecksCopy, InverseMember } from "@/data/schema/inverses-lab";
import { countLeft, countRight, type PairReport } from "./inverse-math";
import { crowded, preimage, unreached, type InverseMap } from "./inverse-map";
import { fill, nameOf } from "./inverse-math-text";
import type { LeftTrip, RightTrip } from "./inverse-math";

interface Pools {
  readonly signs: InverseMember[];
  readonly spellings: InverseMember[];
}

const isNotOk = ({ isOk }: LeftTrip) => !isOk;
const isNotOkForBadRight = ({ isOk }: RightTrip) => !isOk;

/** The three live lines of the bench: left law, right law, and the verdict, each naming its first witness (a missing arrow back first). */
export function checkLines(report: PairReport, copy: InverseChecksCopy, pools: Pools) {
  const missing = head(report.missing);
  const missingLine =
    missing === undefined ? null : fill(copy.missingLine, { y: missing, yName: nameOf(pools.spellings, missing) });
  const badLeft = find(report.left, isNotOk);
  const badRight = find(report.right, isNotOkForBadRight);
  const left =
    missingLine ??
    (badLeft === undefined
      ? copy.leftYes
      : fill(copy.leftNo, {
          x: badLeft.x,
          xName: nameOf(pools.signs, badLeft.x),
          y: badLeft.y ?? "?",
          yName: nameOf(pools.spellings, badLeft.y),
          back: badLeft.back ?? "?",
          backName: nameOf(pools.signs, badLeft.back),
        }));
  const right =
    missingLine ??
    (badRight === undefined
      ? copy.rightYes
      : fill(copy.rightNo, {
          y: badRight.y,
          yName: nameOf(pools.spellings, badRight.y),
          x: badRight.x ?? "?",
          xName: nameOf(pools.signs, badRight.x),
          back: badRight.back ?? "?",
          backName: nameOf(pools.spellings, badRight.back),
        }));
  const inverse = report.isInverse ? copy.inverseYes : (missingLine ?? copy.inverseNo);
  return { left, right, inverse };
}

/** What the theory promises before any arrow is drawn back: does a left / right inverse exist, and how many? */
export function existLines(map: InverseMap, copy: InverseChecksCopy, pools: Pools) {
  const clash = head(crowded(map));
  const pre = clash === undefined ? [] : preimage(map, clash);
  const injective =
    clash === undefined
      ? fill(copy.injectiveYes, { n: countLeft(map) })
      : fill(copy.injectiveNo, {
          x: pre[0],
          xName: nameOf(pools.signs, pre[0]),
          x2: pre[1],
          x2Name: nameOf(pools.signs, pre[1]),
          y: clash,
          yName: nameOf(pools.spellings, clash),
        });
  const gap = head(unreached(map));
  const surjective =
    gap === undefined
      ? fill(copy.surjectiveYes, { n: countRight(map) })
      : fill(copy.surjectiveNo, { y: gap, yName: nameOf(pools.spellings, gap) });
  return { injective, surjective, hasLeft: clash === undefined, hasRight: gap === undefined };
}
