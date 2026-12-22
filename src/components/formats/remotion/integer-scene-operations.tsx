"use client";

import { map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { Line } from "./integer-scene-kit";
import { INTEGER_VIEW } from "./integer-scene-kit-parts";
import { addSlips, balanceOf, boxText, embed, multiplySlips, signed } from "../labs/integer-math";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import { ADD, MULTIPLY, OPERATIONS_SCENE } from "./integer-scene-operations-parts";
import * as Drawing from "@/components/ui/Drawing";
const NATS = range(0, 6);
const natX = (naturalNumber: number) => 150 + naturalNumber * 120;
/** The same sum read as balances: (+3) + (−3) = 0 and (−3) × (+2) = −6. */
const balances = (x: number, operation: string, y: number, result: number) =>
  `(${signed(x, true)}) ${operation} (${signed(y, true)}) = ${signed(result, true)}`;

/** Boxes added: masuk with masuk, keluar with keluar. */
function SumLines({ frame, labels }: ActionProps) {
  const add = grow(frame, 4, 16);
  const sum = addSlips(ADD.x, ADD.y);
  const addGroupOpacity = round(add, 2);
  const addTitleText = labels.addTitle ?? "";
  const addBalance = {
    text: balances(balanceOf(ADD.x), "+", balanceOf(ADD.y), balanceOf(sum)),
    opacity: grow(frame, 16, 24),
  };
  return (
    <g opacity={addGroupOpacity}>
      <Line {...OPERATIONS_SCENE.addTitle} text={addTitleText} />
      <Line {...OPERATIONS_SCENE.addText} />
      <Line {...OPERATIONS_SCENE.addBalance} {...addBalance} />
    </g>
  );
}

/** Boxes multiplied by the crosswise rule. */
function ProductLines({ frame, labels }: ActionProps) {
  const multiply = grow(frame, 30, 42);
  const product = multiplySlips(MULTIPLY.x, MULTIPLY.y);
  const multiplyGroupOpacity = round(multiply, 2);
  const multiplyTitleText = labels.mulTitle ?? "";
  const multiplyBalance = {
    text: balances(balanceOf(MULTIPLY.x), "×", balanceOf(MULTIPLY.y), balanceOf(product)),
    opacity: grow(frame, 42, 50),
  };
  return (
    <g opacity={multiplyGroupOpacity}>
      <Line {...OPERATIONS_SCENE.multiplyTitle} text={multiplyTitleText} />
      <Line {...OPERATIONS_SCENE.multiplyText} />
      <Line {...OPERATIONS_SCENE.multiplyBalance} {...multiplyBalance} />
    </g>
  );
}

/** Every natural number n takes its seat in ℤ as the box [n, 0]. */
function NaturalSeats({ frame, labels }: ActionProps) {
  const nat = grow(frame, 58, 70);
  const arrows = grow(frame, 70, 86);
  const renderNaturalDot = (nat: number) => {
    const embedHead = arrows > 0.9 ? "url(#intEmbedArrow)" : undefined;
    const embedArrowY2 = round(222 + 34 * arrows, 2);
    const seatGroupOpacity = round(arrows, 2);
    const seatBoxX = natX(nat) - 40;
    return (
      <g key={nat}>
        <circle cx={natX(nat)} {...OPERATIONS_SCENE.naturalDisc} />
        <Line x={natX(nat)} {...OPERATIONS_SCENE.naturalText} text={String(nat)} />
        <line x1={natX(nat)} {...OPERATIONS_SCENE.embedArrow} x2={natX(nat)} y2={embedArrowY2} markerEnd={embedHead} />
        <g opacity={seatGroupOpacity}>
          <rect x={seatBoxX} {...OPERATIONS_SCENE.seatBox} />
          <Line x={natX(nat)} {...OPERATIONS_SCENE.seatText} text={boxText(embed(nat))} />
        </g>
      </g>
    );
  };
  const naturalDots = map(NATS, renderNaturalDot);
  const natGroupOpacity = round(nat, 2);
  const embedTitleText = labels.embedTitle ?? "";
  const natTextText = labels.natCaption ?? "";
  const integerTextText = labels.intCaption ?? "";
  return (
    <g opacity={natGroupOpacity}>
      <Line {...OPERATIONS_SCENE.embedTitle} text={embedTitleText} />
      <Line {...OPERATIONS_SCENE.natText} text={natTextText} />
      <Line {...OPERATIONS_SCENE.integerText} text={integerTextText} />
      {naturalDots}
    </g>
  );
}

/**
 * Babak 3: boxes are added and multiplied through any of their slips (masuk with masuk, keluar with keluar; the
 * crosswise rule for ×), and every natural number n takes a seat in ℤ as the box [n, 0], which is not n itself.
 */
export function OperationsScene({ frame, labels }: ActionProps) {
  const embedText = { text: labels.embedLine ?? "", opacity: grow(frame, 88, 98) } as const;
  return (
    <Drawing.Canvas viewBox={INTEGER_VIEW} style={FULL_SIZE}>
      <SumLines frame={frame} labels={labels} />
      <ProductLines frame={frame} labels={labels} />
      <NaturalSeats frame={frame} labels={labels} />
      <Drawing.Definitions>
        <Drawing.Marker {...OPERATIONS_SCENE.arrowhead}>
          <Drawing.Path {...OPERATIONS_SCENE.arrowTip} />
        </Drawing.Marker>
      </Drawing.Definitions>
      <Line {...OPERATIONS_SCENE.embedText} {...embedText} />
    </Drawing.Canvas>
  );
}
