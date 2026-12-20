"use client";

import React from "react";
import type { UnionsLabConfig } from "@/data/topic-schema";
import { surface } from "@/components/ui/recipes";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";

export const VENN_PLAYGROUND_CARD = {
  memberBox: { className: surface({ variant: "canvas", radius: "2xl", padding: "sm", className: "space-y-2.5" }) },
  overlapName: {
    x: "280",
    y: "46",
    textAnchor: "middle",
    className: "fill-[#6b4a10] dark:fill-[#d99b26]",
    fontSize: "13",
    fontWeight: "bold",
  },
  overlapItems: {
    x: "280",
    y: "116",
    textAnchor: "middle",
    className: "fill-[#6b4a10] dark:fill-[#d99b26]",
    fontSize: "18",
    fontWeight: "bold",
  },
  resultBox: { className: surface({ variant: "elevated", radius: "2xl", className: "p-3.5" }) },
  resultFormula: { className: "mt-1.5 overflow-x-auto text-xs sm:text-sm" },
  card: { className: surface({ padding: "lg", className: "space-y-6" }) },
  picture: { className: surface({ variant: "canvas", radius: "2xl", padding: "sm" }) },
  drawing: { viewBox: "0 0 560 220", className: "h-auto max-h-56 w-full" },
  circleA: { cy: "110", r: "88", fill: "rgba(240,100,73,0.18)", stroke: "#F06449", strokeWidth: "2.5" },
  circleB: { cy: "110", r: "88", fill: "rgba(15,118,110,0.18)", stroke: "#0f766e", strokeWidth: "2.5" },
  onlyInAName: { y: "46", className: "fill-[#b43a29] dark:fill-[#f06449]", fontSize: "14", fontWeight: "bold" },
  onlyInBName: { y: "46", className: "fill-[#0f766e] dark:fill-[#2dd4bf]", fontSize: "14", fontWeight: "bold" },
  onlyInAItems: { x: "175", y: "116", textAnchor: "middle", fill: "currentColor", fontSize: "18", fontWeight: "bold" },
  onlyInBItems: { x: "385", y: "116", textAnchor: "middle", fill: "currentColor", fontSize: "18", fontWeight: "bold" },
  resultGrid: { className: "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4" },
} as const;

interface VennPictureProps {
  readonly isDisjoint: boolean;
  readonly diffAB: string[];
  readonly interAB: string[];
  readonly diffBA: string[];
}

/** The two circles, with each member in its region. */
export function VennPicture({ isDisjoint, diffAB, interAB, diffBA }: VennPictureProps) {
  const circleAX = isDisjoint ? 175 : 215;
  const circleBX = isDisjoint ? 385 : 345;
  const labelAX = isDisjoint ? 115 : 150;
  const labelBX = isDisjoint ? 405 : 375;
  const overlapLabel = !isDisjoint ? <text {...VENN_PLAYGROUND_CARD.overlapName}>A ∩ B</text> : null;
  const onlyInAText = diffAB.length ? diffAB.join(", ") : "—";
  const overlapMembers = !isDisjoint ? <text {...VENN_PLAYGROUND_CARD.overlapItems}>{interAB.join(", ")}</text> : null;
  const onlyInBText = diffBA.length ? diffBA.join(", ") : "—";
  return (
    <div {...VENN_PLAYGROUND_CARD.picture}>
      <svg {...VENN_PLAYGROUND_CARD.drawing}>
        <circle cx={circleAX} {...VENN_PLAYGROUND_CARD.circleA} />
        <circle cx={circleBX} {...VENN_PLAYGROUND_CARD.circleB} />
        <text x={labelAX} {...VENN_PLAYGROUND_CARD.onlyInAName}>
          A \ B
        </text>
        <text x={labelBX} {...VENN_PLAYGROUND_CARD.onlyInBName}>
          B \ A
        </text>
        {overlapLabel}
        <text {...VENN_PLAYGROUND_CARD.onlyInAItems}>{onlyInAText}</text>
        {overlapMembers}
        <text {...VENN_PLAYGROUND_CARD.onlyInBItems}>{onlyInBText}</text>
      </svg>
    </div>
  );
}

interface SetPickerProps {
  readonly config: UnionsLabConfig;
  readonly list: string[];
  readonly toggleIn: (setter: React.Dispatch<React.SetStateAction<string[]>>, item: string) => void;
  readonly set: React.Dispatch<React.SetStateAction<string[]>>;
  readonly axis: "setA" | "setB";
  readonly label: string;
}

/** One of the two sets, its members to switch on and off. */
export function SetPicker({ config, list, toggleIn, set, axis, label }: SetPickerProps) {
  const memberToggles = config.universe.map((item) => {
    const isOn = list.includes(item);
    const toggleItem = () => toggleIn(set, item);
    const itemButtonClassName = lab.memberToggle({ active: isOn, shape: "mono", fill: axis });
    return (
      <button key={item} type={BUTTON_TYPE} onClick={toggleItem} className={itemButtonClassName}>
        {item}
      </button>
    );
  });
  return (
    <div {...VENN_PLAYGROUND_CARD.memberBox}>
      <div className={lab.setLabel({ set: axis })}>{label}</div>
      <div className={LAB_LOOKS.wrappingRow}>{memberToggles}</div>
    </div>
  );
}
