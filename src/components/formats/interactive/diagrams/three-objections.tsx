import React from "react";
import { get, times } from "lodash-es";
import { match } from "ts-pattern";
import assembly3dCopy from "@/data/copy/assembly3d.json";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE, washOf } from "./inks";
import { OrderStair, TwinChests } from "./three-objections-parts";

const SELF_BASKET = {
  leftTag: { cy: "40", r: "3", fill: INK.secondary, stroke: NO_OUTLINE },
  link: { stroke: INK.gold, strokeWidth: "1.4" },
  rightTag: { cy: "40", r: "3", fill: INK.primary, stroke: NO_OUTLINE },
} as const;

function SelfBasket() {
  const baskets = times(3, (i) => {
    const k = Math.pow(0.55, i);
    const w = 70 * k;
    const h = 48 * k;
    const top = 72 - h;
    const basketStroke = i === 0 ? INK.gold : INK.primary;
    const basketFill = i === 0 ? washOf(INK.gold, 12) : "none";
    const basket = { d: `M${60 - w / 2} ${top} L${60 - w / 2.6} 72 H${60 + w / 2.6} L${60 + w / 2} ${top} Z`, strokeWidth: 2 - i * 0.4 };
    return <path key={i} {...basket} stroke={basketStroke} fill={basketFill} />;
  });
  const basketTags = [34, 82].map((x) => {
    const leftTagCx = x - 4;
    const linkPath = `M${x - 1} 40 H${x + 1}`;
    const rightTagCx = x + 4;
    return (
      <g key={x}>
        <circle cx={leftTagCx} {...SELF_BASKET.leftTag} />
        <path d={linkPath} {...SELF_BASKET.link} />
        <circle cx={rightTagCx} {...SELF_BASKET.rightTag} />
      </g>
    );
  });
  return (
    <>
      {baskets}
      {basketTags}
    </>
  );
}

const NAME_BOARDS = {
  stand: { stroke: INK.soft, strokeWidth: "1.5" },
  board: { y: "36", width: "30", height: "20", rx: "3", strokeWidth: "1.8" },
  glyph: { y: "50", textAnchor: "middle", fill: INK.strong, fontWeight: "bold", stroke: NO_OUTLINE },
  arc: { d: "M22 34 Q60 6 98 34", stroke: INK.gold, strokeWidth: "2" },
} as const;

function NameBoards() {
  const glyphs: string[] = get(assembly3dCopy, ["boardGlyphs", "three-objections"], []);
  const boards = [22, 60, 98].map((x, i) => ({ x, glyph: glyphs[i] ?? "" }));
  const nameBoards = boards.map((b, i) => {
    const boardStroke = i === 1 ? INK.gold : INK.secondary;
    const boardFill = washOf(i === 1 ? INK.gold : INK.secondary, 12);
    const labelSize = i === 0 ? 8 : 11;
    const standPath = `M${b.x} 54 V74`;
    const boardX = b.x - 15;
    return (
      <g key={b.x}>
        <path d={standPath} {...NAME_BOARDS.stand} />
        <rect x={boardX} {...NAME_BOARDS.board} stroke={boardStroke} fill={boardFill} />
        <text x={b.x} {...NAME_BOARDS.glyph} fontSize={labelSize}>
          {b.glyph}
        </text>
      </g>
    );
  });
  return (
    <>
      <path {...NAME_BOARDS.arc} />
      {nameBoards}
    </>
  );
}

const AGREEMENT_GONG = {
  frame: { d: "M32 74 V16 M88 74 V16 M28 16 H92", stroke: INK.soft, strokeWidth: "2.2" },
  strings: { d: "M50 16 V26 M70 16 V26", stroke: INK.gold, strokeWidth: "1.3" },
  gong: { cx: "60", cy: "44", r: "18", stroke: INK.gold, strokeWidth: "2.2", fill: washOf(INK.gold, 16) },
  boss: { cx: "60", cy: "44", r: "6", fill: INK.gold, stroke: NO_OUTLINE },
  mallet: { d: "M90 66 L104 48", stroke: INK.primary, strokeWidth: "2" },
  malletHead: { cx: "105", cy: "46", r: "4", fill: INK.primary, stroke: NO_OUTLINE },
} as const;

function AgreementGong() {
  return (
    <>
      <path {...AGREEMENT_GONG.frame} />
      <path {...AGREEMENT_GONG.strings} />
      <circle {...AGREEMENT_GONG.gong} />
      <circle {...AGREEMENT_GONG.boss} />
      <path {...AGREEMENT_GONG.mallet} />
      <circle {...AGREEMENT_GONG.malletHead} />
    </>
  );
}

export function ThreeObjectionsDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <OrderStair />)
    .with(2, () => <TwinChests />)
    .with(3, () => <SelfBasket />)
    .with(4, () => <NameBoards />)
    .otherwise(() => <AgreementGong />);
}
