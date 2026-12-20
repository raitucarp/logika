import { map } from "lodash-es";
import { INK, washOf } from "./inks";
import { Twig, Ground } from "./banyan-lineage-parts";

const BRANCH_RIBBON = {
  tip: { width: 7, height: 8, rx: 2, stroke: INK.gold, strokeWidth: "1.3" },
  tree: {
    path: "M60 78 V54 M60 54 Q40 40 30 26 M60 54 Q62 36 74 22 M30 26 L22 18 M30 26 L48 14 M74 22 L100 22",
    width: 2,
  },
  chosen: { path: "M60 78 V54 Q62 36 74 22 L100 22", tone: INK.gold, width: 3.4 },
} as const;

const renderRibbonTip = ([x, y]: number[], index: number) => {
  const tipFill = washOf(INK.gold, index === 3 ? 60 : 22);
  const tip = { x: x - 3.5, y: y - 6 };
  return (
    <g key={x}>
      <rect {...tip} {...BRANCH_RIBBON.tip} fill={tipFill} />
    </g>
  );
};

export function BranchRibbon() {
  const tips = [
    [22, 14],
    [48, 10],
    [74, 12],
    [100, 18],
  ];
  const ribbonTips = map(tips, renderRibbonTip);
  return (
    <>
      <Ground />
      <Twig {...BRANCH_RIBBON.tree} />
      <Twig {...BRANCH_RIBBON.chosen} />
      {ribbonTips}
    </>
  );
}
