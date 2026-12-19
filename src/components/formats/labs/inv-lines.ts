import { find, head } from "lodash-es";
import type { InvChecksCopy, InvMember } from "@/data/schema/inverses-lab";
import { countLeft, countRight, crowded, fill, nameOf, preimage, unreached, type InvMap, type PairReport } from "./inv-math";

interface Pools {
  readonly signs: InvMember[];
  readonly spellings: InvMember[];
}

/** The three live lines of the bench: left law, right law, and the verdict, each naming its first witness (a missing arrow back first). */
export function checkLines(report: PairReport, copy: InvChecksCopy, pools: Pools) {
  const missing = head(report.missing);
  const missingLine = missing === undefined ? null : fill(copy.missingLine, { y: missing, yName: nameOf(pools.spellings, missing) });
  const badLeft = find(report.left, ({ isOk }) => !isOk);
  const badRight = find(report.right, ({ isOk }) => !isOk);
  const left = missingLine ?? (badLeft === undefined
    ? copy.leftYes
    : fill(copy.leftNo, {
      x: badLeft.x,
      xName: nameOf(pools.signs, badLeft.x),
      y: badLeft.y ?? "?",
      yName: nameOf(pools.spellings, badLeft.y),
      back: badLeft.back ?? "?",
      backName: nameOf(pools.signs, badLeft.back),
    }));
  const right = missingLine ?? (badRight === undefined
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
export function existLines(m: InvMap, copy: InvChecksCopy, pools: Pools) {
  const clash = head(crowded(m));
  const pre = clash === undefined ? [] : preimage(m, clash);
  const injective = clash === undefined
    ? fill(copy.injectiveYes, { n: countLeft(m) })
    : fill(copy.injectiveNo, {
      x: pre[0],
      xName: nameOf(pools.signs, pre[0]),
      x2: pre[1],
      x2Name: nameOf(pools.signs, pre[1]),
      y: clash,
      yName: nameOf(pools.spellings, clash),
    });
  const gap = head(unreached(m));
  const surjective = gap === undefined
    ? fill(copy.surjectiveYes, { n: countRight(m) })
    : fill(copy.surjectiveNo, { y: gap, yName: nameOf(pools.spellings, gap) });
  return { injective, surjective, hasLeft: clash === undefined, hasRight: gap === undefined };
}
