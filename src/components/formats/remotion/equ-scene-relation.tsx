"use client";

import React from "react";
import { map } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { EQU_VIEW, HUE } from "./equ-scene-kit";
import { FULL_SIZE, type ActProps, type StageLabels } from "./stage-kit";
import { Column, Cords } from "./equ-scene-relation-parts";

const RELATION_SCENE = {
  arrowhead: { viewBox: "0 0 10 10", refX: "9", refY: "5", markerWidth: "7", markerHeight: "7", orient: "auto-start-reverse" },
  arrowTip: { d: "M0 0 L10 5 L0 10 z" },
  reflTitle: { x: 150, y: 30, textAnchor: "middle", fill: HUE.ink, fontSize: "18", fontWeight: "bold" },
  reflLeft: { x: 70 },
  reflRight: { x: 230 },
  reflCords: { x1: 70, x2: 230 },
  reflText: { x: 150, y: 292, textAnchor: "middle", fill: HUE.teal, fontSize: "16", fontWeight: "bold" },
  symTitle: { x: 440, y: 30, textAnchor: "middle", fill: HUE.ink, fontSize: "18", fontWeight: "bold" },
  symLeft: { x: 360 },
  symRight: { x: 520 },
  forthCords: { x1: 360, x2: 520 },
  backCords: { x1: 520, x2: 360 },
  symText: { x: 440, y: 292, textAnchor: "middle", fill: HUE.teal, fontSize: "16", fontWeight: "bold" },
  transTitle: { x: 730, y: 30, textAnchor: "middle", fill: HUE.ink, fontSize: "18", fontWeight: "bold" },
  transLeft: { x: 620 },
  transMiddle: { x: 730 },
  transRight: { x: 840 },
  firstCords: { x1: 620, x2: 730 },
  secondCords: { x1: 730, x2: 840 },
  chainCords: { x1: 620, x2: 840, isGold: true },
  transText: { x: 730, y: 292, textAnchor: "middle", fill: HUE.gold, fontSize: "16", fontWeight: "bold" },
} as const;

interface ReflexivePanelProps {
  readonly frame: number;
  readonly tp: string;
  readonly t: StageLabels;
}

/** A ≈ A: everyone is tied to themself. */
function ReflexivePanel({ frame, tp, t }: ReflexivePanelProps) {
  const reflGroupOpacity = grow(frame, 2, 10);
  const reflCordsOpacity = grow(frame, 8, 26);
  const reflTextOpacity = grow(frame, 22, 30);
  return (
    <g opacity={reflGroupOpacity}>
      <text {...RELATION_SCENE.reflTitle}>{t.reflTitle}</text>
      <Column {...RELATION_SCENE.reflLeft} prefix={tp} caption={t.guestsName} />
      <Column {...RELATION_SCENE.reflRight} prefix={tp} caption={t.guestsName} />
      <Cords {...RELATION_SCENE.reflCords} opacity={reflCordsOpacity} />
      <text {...RELATION_SCENE.reflText} opacity={reflTextOpacity}>
        {t.reflLine}
      </text>
    </g>
  );
}

interface SymmetricPanelProps {
  readonly frame: number;
  readonly tp: string;
  readonly pp: string;
  readonly t: StageLabels;
}

/** A ≈ B gives B ≈ A: the cords turn round. */
function SymmetricPanel({ frame, tp, pp, t }: SymmetricPanelProps) {
  const flip = grow(frame, 56, 66);
  const symGroupOpacity = grow(frame, 32, 40);
  const forthCordsOpacity = grow(frame, 38, 50) * (1 - flip);
  return (
    <g opacity={symGroupOpacity}>
      <text {...RELATION_SCENE.symTitle}>{t.symTitle}</text>
      <Column {...RELATION_SCENE.symLeft} prefix={tp} caption={t.guestsName} />
      <Column {...RELATION_SCENE.symRight} prefix={pp} caption={t.platesName} />
      <Cords {...RELATION_SCENE.forthCords} opacity={forthCordsOpacity} />
      <Cords {...RELATION_SCENE.backCords} opacity={flip} />
      <text {...RELATION_SCENE.symText} opacity={flip}>
        {t.symLine}
      </text>
    </g>
  );
}

interface TransitivePanelProps {
  readonly frame: number;
  readonly tp: string;
  readonly pp: string;
  readonly t: StageLabels;
}

/** A ≈ B and B ≈ C give A ≈ C: two cords become one. */
function TransitivePanel({ frame, tp, pp, t }: TransitivePanelProps) {
  const kp = t.bowlPrefix ?? "k";
  const chain = grow(frame, 86, 96);
  const transGroupOpacity = grow(frame, 68, 76);
  const transMiddleOpacity = 1 - chain * 0.75;
  const firstCordsOpacity = grow(frame, 72, 80) * (1 - chain);
  const secondCordsOpacity = grow(frame, 76, 84) * (1 - chain);
  return (
    <g opacity={transGroupOpacity}>
      <text {...RELATION_SCENE.transTitle}>{t.transTitle}</text>
      <Column {...RELATION_SCENE.transLeft} prefix={tp} caption={t.guestsName} />
      <Column {...RELATION_SCENE.transMiddle} prefix={pp} caption={t.platesName} opacity={transMiddleOpacity} />
      <Column {...RELATION_SCENE.transRight} prefix={kp} caption={t.bowlsName} />
      <Cords {...RELATION_SCENE.firstCords} opacity={firstCordsOpacity} />
      <Cords {...RELATION_SCENE.secondCords} opacity={secondCordsOpacity} />
      <Cords {...RELATION_SCENE.chainCords} opacity={chain} />
      <text {...RELATION_SCENE.transText} opacity={chain}>
        {t.transLine}
      </text>
    </g>
  );
}

/**
 * Babak 2: three properties from one dulang. Id lays every guest against himself; f's cords turn round into f⁻¹;
 * f and g chained become g ∘ f from the guests straight to the bowls.
 */
export function RelationScene({ frame, t }: ActProps) {
  const tp = t.guestPrefix ?? "t";
  const pp = t.platePrefix ?? "p";

  const arrowHeads = map(
    [
      ["equArrow", HUE.teal],
      ["equArrowGold", HUE.gold],
    ],
    ([id, fill]) => (
      <marker key={id} id={id} {...RELATION_SCENE.arrowhead}>
        <path {...RELATION_SCENE.arrowTip} fill={fill} />
      </marker>
    ),
  );

  return (
    <svg viewBox={EQU_VIEW} style={FULL_SIZE}>
      <defs>{arrowHeads}</defs>
      <ReflexivePanel frame={frame} tp={tp} t={t} />
      <SymmetricPanel frame={frame} tp={tp} pp={pp} t={t} />
      <TransitivePanel frame={frame} tp={tp} pp={pp} t={t} />
    </svg>
  );
}
