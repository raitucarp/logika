"use client";

import { map } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { EQUINUMEROSITY_VIEW, HUE } from "./equinumerosity-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import { Column, Cords } from "./equinumerosity-scene-relation-parts";
import type {
  ReflexivePanelProps,
  SymmetricPanelProps,
  TransitivePanelProps,
} from "./equinumerosity-scene-relation-types";
import * as Drawing from "@/components/ui/Drawing";

const RELATION_SCENE = {
  arrowhead: {
    viewBox: "0 0 10 10",
    refX: "9",
    refY: "5",
    markerWidth: "7",
    markerHeight: "7",
    orient: "auto-start-reverse",
  },
  arrowTip: { d: "M0 0 L10 5 L0 10 z" },
  reflexiveTitle: { x: 150, y: 30, textAnchor: "middle", fill: HUE.ink, fontSize: "18", fontWeight: "bold" },
  reflexiveLeft: { x: 70 },
  reflexiveRight: { x: 230 },
  reflexiveCords: { x1: 70, x2: 230 },
  reflexiveText: { x: 150, y: 292, textAnchor: "middle", fill: HUE.teal, fontSize: "16", fontWeight: "bold" },
  symmetricTitle: { x: 440, y: 30, textAnchor: "middle", fill: HUE.ink, fontSize: "18", fontWeight: "bold" },
  symmetricLeft: { x: 360 },
  symmetricRight: { x: 520 },
  forthCords: { x1: 360, x2: 520 },
  backCords: { x1: 520, x2: 360 },
  symmetricText: { x: 440, y: 292, textAnchor: "middle", fill: HUE.teal, fontSize: "16", fontWeight: "bold" },
  transitiveTitle: { x: 730, y: 30, textAnchor: "middle", fill: HUE.ink, fontSize: "18", fontWeight: "bold" },
  transitiveLeft: { x: 620 },
  transitiveMiddle: { x: 730 },
  transitiveRight: { x: 840 },
  firstCords: { x1: 620, x2: 730 },
  secondCords: { x1: 730, x2: 840 },
  chainCords: { x1: 620, x2: 840, isGold: true },
  transitiveText: { x: 730, y: 292, textAnchor: "middle", fill: HUE.gold, fontSize: "16", fontWeight: "bold" },
} as const;

/** A ≈ A: everyone is tied to themself. */
function ReflexivePanel({ frame, guestPrefix, labels }: ReflexivePanelProps) {
  const reflexiveGroupOpacity = grow(frame, 2, 10);
  const reflexiveCordsOpacity = grow(frame, 8, 26);
  const reflexiveTextOpacity = grow(frame, 22, 30);
  return (
    <g opacity={reflexiveGroupOpacity}>
      <text {...RELATION_SCENE.reflexiveTitle}>{labels.reflTitle}</text>
      <Column {...RELATION_SCENE.reflexiveLeft} prefix={guestPrefix} caption={labels.guestsName} />
      <Column {...RELATION_SCENE.reflexiveRight} prefix={guestPrefix} caption={labels.guestsName} />
      <Cords {...RELATION_SCENE.reflexiveCords} opacity={reflexiveCordsOpacity} />
      <text {...RELATION_SCENE.reflexiveText} opacity={reflexiveTextOpacity}>
        {labels.reflLine}
      </text>
    </g>
  );
}

/** A ≈ B gives B ≈ A: the cords turn round. */
function SymmetricPanel({ frame, guestPrefix, platePrefix, labels }: SymmetricPanelProps) {
  const flip = grow(frame, 56, 66);
  const symmetricGroupOpacity = grow(frame, 32, 40);
  const forthCordsOpacity = grow(frame, 38, 50) * (1 - flip);
  return (
    <g opacity={symmetricGroupOpacity}>
      <text {...RELATION_SCENE.symmetricTitle}>{labels.symTitle}</text>
      <Column {...RELATION_SCENE.symmetricLeft} prefix={guestPrefix} caption={labels.guestsName} />
      <Column {...RELATION_SCENE.symmetricRight} prefix={platePrefix} caption={labels.platesName} />
      <Cords {...RELATION_SCENE.forthCords} opacity={forthCordsOpacity} />
      <Cords {...RELATION_SCENE.backCords} opacity={flip} />
      <text {...RELATION_SCENE.symmetricText} opacity={flip}>
        {labels.symLine}
      </text>
    </g>
  );
}

/** A ≈ B and B ≈ C give A ≈ C: two cords become one. */
function TransitivePanel({ frame, guestPrefix, platePrefix, labels }: TransitivePanelProps) {
  const bowlPrefix = labels.bowlPrefix ?? "k";
  const chain = grow(frame, 86, 96);
  const transitiveGroupOpacity = grow(frame, 68, 76);
  const transitiveMiddleOpacity = 1 - chain * 0.75;
  const firstCordsOpacity = grow(frame, 72, 80) * (1 - chain);
  const secondCordsOpacity = grow(frame, 76, 84) * (1 - chain);
  return (
    <g opacity={transitiveGroupOpacity}>
      <text {...RELATION_SCENE.transitiveTitle}>{labels.transTitle}</text>
      <Column {...RELATION_SCENE.transitiveLeft} prefix={guestPrefix} caption={labels.guestsName} />
      <Column
        {...RELATION_SCENE.transitiveMiddle}
        prefix={platePrefix}
        caption={labels.platesName}
        opacity={transitiveMiddleOpacity}
      />
      <Column {...RELATION_SCENE.transitiveRight} prefix={bowlPrefix} caption={labels.bowlsName} />
      <Cords {...RELATION_SCENE.firstCords} opacity={firstCordsOpacity} />
      <Cords {...RELATION_SCENE.secondCords} opacity={secondCordsOpacity} />
      <Cords {...RELATION_SCENE.chainCords} opacity={chain} />
      <text {...RELATION_SCENE.transitiveText} opacity={chain}>
        {labels.transLine}
      </text>
    </g>
  );
}

const renderArrowHead = ([id, fill]: string[]) => (
  <marker key={id} id={id} {...RELATION_SCENE.arrowhead}>
    <path {...RELATION_SCENE.arrowTip} fill={fill} />
  </marker>
);

/**
 * Babak 2: three properties from one dulang. Id lays every guest against himself; f's cords turn round into f⁻¹;
 * f and g chained become g ∘ f from the guests straight to the bowls.
 */
export function RelationScene({ frame, labels }: ActionProps) {
  const type = labels.guestPrefix ?? "t";
  const platePrefix = labels.platePrefix ?? "p";

  const arrowHeads = map(
    [
      ["equArrow", HUE.teal],
      ["equArrowGold", HUE.gold],
    ],
    renderArrowHead
  );

  return (
    <Drawing.Canvas viewBox={EQUINUMEROSITY_VIEW} style={FULL_SIZE}>
      <Drawing.Definitions>{arrowHeads}</Drawing.Definitions>
      <ReflexivePanel frame={frame} guestPrefix={type} labels={labels} />
      <SymmetricPanel frame={frame} guestPrefix={type} platePrefix={platePrefix} labels={labels} />
      <TransitivePanel frame={frame} guestPrefix={type} platePrefix={platePrefix} labels={labels} />
    </Drawing.Canvas>
  );
}
