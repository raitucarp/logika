import React from "react";
import { uniq } from "lodash-es";
import { wordInk } from "./word-ink";
import { PICTURE_ROLE } from "./lab-looks";

interface KuratowskiBoxesSvgProps {
  readonly first: string;
  readonly second: string;
  readonly outerLabel: string;
  readonly firstLabel: string;
  readonly secondLabel: string;
}

const CORAL = "#F06449";
const TEAL = "#0f766e";
const GOLD = "#D99B26";

const TOKEN = {
  disc: { r: "17" },
  tokenLabel: { textAnchor: "middle", fill: "#fff", fontSize: "17", fontWeight: "bold" },
} as const;

interface TokenProps {
  readonly x: number;
  readonly y: number;
  readonly label: string;
  readonly fill: string;
}

function Token({ x, y, label, fill }: TokenProps) {
  const tokenLabelY = y + 6;
  return (
    <g>
      <circle cx={x} cy={y} {...TOKEN.disc} fill={fill} />
      <text x={x} y={tokenLabelY} {...TOKEN.tokenLabel}>
        {label}
      </text>
    </g>
  );
}

const KURATOWSKI_BOXES_SVG = {
  secondToken: { y: 114 },
  secondBox: {
    x: "230",
    y: "62",
    width: "250",
    height: "104",
    rx: "20",
    fill: "rgba(15,118,110,0.1)",
    stroke: TEAL,
    strokeWidth: "2.5",
  },
  secondName: { x: "355", y: "54", textAnchor: "middle", fill: wordInk(TEAL), fontSize: "12", fontWeight: "bold" },
  drawing: { viewBox: "0 0 520 200", className: "h-auto max-h-52 w-full", role: PICTURE_ROLE },
  outerBox: {
    x: "8",
    y: "22",
    width: "504",
    height: "170",
    rx: "26",
    fill: "rgba(217,155,38,0.08)",
    stroke: GOLD,
    strokeWidth: "2.5",
  },
  outerName: { x: "28", y: "16", fill: wordInk(GOLD), fontSize: "13", fontWeight: "bold" },
  firstBox: { y: "62", height: "104", rx: "20", fill: "rgba(240,100,73,0.12)", stroke: CORAL, strokeWidth: "2.5" },
  firstName: { y: "54", textAnchor: "middle", fill: wordInk(CORAL), fontSize: "12", fontWeight: "bold" },
  firstToken: { y: 114, fill: CORAL },
} as const;

const renderSecondToken = (bigMember: string, index: number) => {
  const secondTokenFill = index === 0 ? CORAL : TEAL;
  const secondTokenX = 310 + index * 90;
  return (
    <Token
      key={bigMember}
      x={secondTokenX}
      {...KURATOWSKI_BOXES_SVG.secondToken}
      label={bigMember}
      fill={secondTokenFill}
    />
  );
};

/**
 * Wiener–Kuratowski pair drawn as nested boxes: the outer box holds {a} and {a, b}.
 * The first coordinate sits in BOTH inner boxes; the second only in the larger one.
 * When a = b the two inner boxes are the same set, so only one is drawn.
 */
export function KuratowskiBoxesSvg({ first, second, outerLabel, firstLabel, secondLabel }: KuratowskiBoxesSvgProps) {
  const isCollapsed = first === second;
  const bigMembers = uniq([first, second]);

  const firstBoxX = isCollapsed ? 160 : 40;
  const firstBoxWidth = isCollapsed ? 200 : 150;
  const firstLabelX = isCollapsed ? 260 : 115;
  const firstTokenX = isCollapsed ? 260 : 115;
  const secondTokens = bigMembers.map(renderSecondToken);
  const secondBox = !isCollapsed ? (
    <g>
      <rect {...KURATOWSKI_BOXES_SVG.secondBox} />
      <text {...KURATOWSKI_BOXES_SVG.secondName}>{secondLabel}</text>
      {secondTokens}
    </g>
  ) : null;
  return (
    <svg {...KURATOWSKI_BOXES_SVG.drawing} aria-label={outerLabel}>
      <rect {...KURATOWSKI_BOXES_SVG.outerBox} />
      <text {...KURATOWSKI_BOXES_SVG.outerName}>{outerLabel}</text>

      <rect x={firstBoxX} {...KURATOWSKI_BOXES_SVG.firstBox} width={firstBoxWidth} />
      <text x={firstLabelX} {...KURATOWSKI_BOXES_SVG.firstName}>
        {firstLabel}
      </text>
      <Token x={firstTokenX} {...KURATOWSKI_BOXES_SVG.firstToken} label={first} />

      {secondBox}
    </svg>
  );
}
