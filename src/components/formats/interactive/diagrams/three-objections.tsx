import React from "react";
import { get, times } from "lodash-es";
import { match } from "ts-pattern";
import assembly3dCopy from "@/data/copy/assembly3d.json";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE, washOf } from "./inks";
import { OrderStair, TwinChests } from "./three-objections-parts";

interface Board {
  x: number;
  glyph: string;
}

const SELF_BASKET = {
  leftTag: { cy: "40", r: "3", fill: INK.secondary, stroke: NO_OUTLINE },
  link: { stroke: INK.gold, strokeWidth: "1.4" },
  rightTag: { cy: "40", r: "3", fill: INK.primary, stroke: NO_OUTLINE },
} as const;

const renderBasket = (index: number) => {
  const shrinkFactor = Math.pow(0.55, index);
  const width = 70 * shrinkFactor;
  const height = 48 * shrinkFactor;
  const top = 72 - height;
  const basketStroke = index === 0 ? INK.gold : INK.primary;
  const basketFill = index === 0 ? washOf(INK.gold, 12) : "none";
  const basket = {
    d: `M${60 - width / 2} ${top} L${60 - width / 2.6} 72 H${60 + width / 2.6} L${60 + width / 2} ${top} Z`,
    strokeWidth: 2 - index * 0.4,
  };
  return <path key={index} {...basket} stroke={basketStroke} fill={basketFill} />;
};
const renderBasketTag = (x: number) => {
  const leftTagCenterX = x - 4;
  const linkPath = `M${x - 1} 40 H${x + 1}`;
  const rightTagCenterX = x + 4;
  return (
    <g key={x}>
      <circle cx={leftTagCenterX} {...SELF_BASKET.leftTag} />
      <path d={linkPath} {...SELF_BASKET.link} />
      <circle cx={rightTagCenterX} {...SELF_BASKET.rightTag} />
    </g>
  );
};

function SelfBasket() {
  const baskets = times(3, renderBasket);
  const basketTags = [34, 82].map(renderBasketTag);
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

const renderBoard = (board: Board, index: number) => {
  const boardStroke = index === 1 ? INK.gold : INK.secondary;
  const boardFill = washOf(index === 1 ? INK.gold : INK.secondary, 12);
  const labelSize = index === 0 ? 8 : 11;
  const standPath = `M${board.x} 54 V74`;
  const boardX = board.x - 15;
  return (
    <g key={board.x}>
      <path d={standPath} {...NAME_BOARDS.stand} />
      <rect x={boardX} {...NAME_BOARDS.board} stroke={boardStroke} fill={boardFill} />
      <text x={board.x} {...NAME_BOARDS.glyph} fontSize={labelSize}>
        {board.glyph}
      </text>
    </g>
  );
};

function NameBoards() {
  const glyphs: string[] = get(assembly3dCopy, ["boardGlyphs", "three-objections"], []);
  const createBoard = (x: number, index: number) => ({ x, glyph: glyphs[index] ?? "" });
  const boards = [22, 60, 98].map(createBoard);
  const nameBoards = boards.map(renderBoard);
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

const whenOne = () => <OrderStair />;
const whenTwo = () => <TwinChests />;
const whenThree = () => <SelfBasket />;
const whenFour = () => <NameBoards />;
const otherwiseAgreementGong = () => <AgreementGong />;

export function ThreeObjectionsDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .otherwise(otherwiseAgreementGong);
}
