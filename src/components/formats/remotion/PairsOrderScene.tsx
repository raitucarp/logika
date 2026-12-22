"use client";

import { interpolate } from "remotion";
import { type ActionProps, type StageLabels } from "./stage-kit";
import { CORAL, PAIRS_ORDER_SCENE, TEAL } from "./pairs-order-scene-layout";
import * as Drawing from "@/components/ui/Drawing";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const TOKEN = {
  disc: { r: "30" },
  letter: { y: "10", textAnchor: "middle", fill: "#fff", fontSize: "30", fontWeight: "bold" },
} as const;

interface TokenProps {
  readonly x: number;
  readonly y: number;
  readonly label: string;
  readonly fill: string;
}

function Token({ x, y, label, fill }: TokenProps) {
  const tokenTransform = `translate(${x}, ${y})`;
  return (
    <g transform={tokenTransform}>
      <circle {...TOKEN.disc} fill={fill} />
      <text {...TOKEN.letter}>{label}</text>
    </g>
  );
}

interface UnorderedPairProps {
  readonly leftX: (from: number, to: number) => number;
  readonly lift: number;
  readonly first: string;
  readonly second: string;
  readonly labels: StageLabels;
}

/** {a, b}: the two tokens trade places and the set stays the same. */
function UnorderedPair({ leftX, lift, first, second, labels }: UnorderedPairProps) {
  const firstToken = { x: leftX(165, 265), y: 150 - lift };
  const secondToken = { x: leftX(265, 165), y: 150 + lift };
  return (
    <g>
      <text {...PAIRS_ORDER_SCENE.unorderedTitle}>{labels.unorderedTitle}</text>
      <text {...PAIRS_ORDER_SCENE.leftBrace}>{"{"}</text>
      <text {...PAIRS_ORDER_SCENE.rightBrace}>{"}"}</text>
      <Token {...firstToken} label={first} fill={CORAL} />
      <Token {...secondToken} label={second} fill={TEAL} />
      <rect {...PAIRS_ORDER_SCENE.samePlate} />
      <text {...PAIRS_ORDER_SCENE.sameText}>{labels.sameVerdict}</text>
    </g>
  );
}

interface OrderedPairProps {
  readonly leftX: (from: number, to: number) => number;
  readonly lift: number;
  readonly swap: number;
  readonly first: string;
  readonly second: string;
  readonly labels: StageLabels;
}

/** ⟨a, b⟩: once the tokens trade places it is another pair. */
function OrderedPair({ leftX, lift, swap, first, second, labels }: OrderedPairProps) {
  const isSwapped = swap > 0.98;
  const verdictFill = isSwapped ? "rgba(240,100,73,0.18)" : "rgba(148,163,184,0.1)";
  const verdictStroke = isSwapped ? CORAL : "rgba(148,163,184,0.4)";
  const verdictTextFill = isSwapped ? CORAL : "rgba(246,240,228,0.6)";
  const verdict = isSwapped ? labels.diffVerdict : labels.waitVerdict;
  const firstPlace = { x: leftX(595, 695), y: 150 - lift };
  const secondPlace = { x: leftX(695, 595), y: 150 + lift };
  return (
    <g>
      <text {...PAIRS_ORDER_SCENE.orderedTitle}>{labels.orderedTitle}</text>
      <text {...PAIRS_ORDER_SCENE.leftAngle}>⟨</text>
      <text {...PAIRS_ORDER_SCENE.rightAngle}>⟩</text>
      <text {...PAIRS_ORDER_SCENE.firstText}>{labels.first}</text>
      <text {...PAIRS_ORDER_SCENE.secondText}>{labels.second}</text>
      <rect {...PAIRS_ORDER_SCENE.firstSlot} />
      <rect {...PAIRS_ORDER_SCENE.secondSlot} />
      <Token {...firstPlace} label={first} fill={CORAL} />
      <Token {...secondPlace} label={second} fill={TEAL} />
      <rect {...PAIRS_ORDER_SCENE.verdictPlate} fill={verdictFill} stroke={verdictStroke} />
      <text {...PAIRS_ORDER_SCENE.verdictText} fill={verdictTextFill}>
        {verdict}
      </text>
    </g>
  );
}

/** Babak 1: swapping inside { } changes nothing; swapping inside ⟨ ⟩ makes a different pair. */
export function PairsOrderScene({ frame, labels }: ActionProps) {
  const swap = interpolate(frame, [28, 68], [0, 1], clamp);
  const lift = Math.sin(swap * Math.PI) * 46;
  const first = labels.pairA ?? "";
  const second = labels.pairB ?? "";
  const leftX = (from: number, to: number) => from + (to - from) * swap;

  return (
    <Drawing.Canvas {...PAIRS_ORDER_SCENE.canvas}>
      <UnorderedPair leftX={leftX} lift={lift} first={first} second={second} labels={labels} />

      <Drawing.Line {...PAIRS_ORDER_SCENE.divider} />

      <OrderedPair leftX={leftX} lift={lift} swap={swap} first={first} second={second} labels={labels} />
    </Drawing.Canvas>
  );
}
