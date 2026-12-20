"use client";

import React from "react";
import type { UnionsLabConfiguration } from "@/data/topic-schema";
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
  firstCircle: { cy: "110", r: "88", fill: "rgba(240,100,73,0.18)", stroke: "#F06449", strokeWidth: "2.5" },
  secondCircle: { cy: "110", r: "88", fill: "rgba(15,118,110,0.18)", stroke: "#0f766e", strokeWidth: "2.5" },
  onlyInFirstName: { y: "46", className: "fill-[#b43a29] dark:fill-[#f06449]", fontSize: "14", fontWeight: "bold" },
  onlyInSecondName: { y: "46", className: "fill-[#0f766e] dark:fill-[#2dd4bf]", fontSize: "14", fontWeight: "bold" },
  onlyInFirstItems: {
    x: "175",
    y: "116",
    textAnchor: "middle",
    fill: "currentColor",
    fontSize: "18",
    fontWeight: "bold",
  },
  onlyInSecondItems: {
    x: "385",
    y: "116",
    textAnchor: "middle",
    fill: "currentColor",
    fontSize: "18",
    fontWeight: "bold",
  },
  resultGrid: { className: "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4" },
} as const;

interface VennPictureProps {
  readonly isDisjoint: boolean;
  readonly differenceFirstSecond: string[];
  readonly intersection: string[];
  readonly differenceSecondFirst: string[];
}

/** The two circles, with each member in its region. */
export function VennPicture({
  isDisjoint,
  differenceFirstSecond,
  intersection,
  differenceSecondFirst,
}: VennPictureProps) {
  const circleAxis = isDisjoint ? 175 : 215;
  const circleBoxX = isDisjoint ? 385 : 345;
  const labelAxis = isDisjoint ? 115 : 150;
  const labelBoxX = isDisjoint ? 405 : 375;
  const overlapLabel = !isDisjoint ? <text {...VENN_PLAYGROUND_CARD.overlapName}>A ∩ B</text> : null;
  const onlyInFirstText = differenceFirstSecond.length ? differenceFirstSecond.join(", ") : "—";
  const overlapMembers = !isDisjoint ? (
    <text {...VENN_PLAYGROUND_CARD.overlapItems}>{intersection.join(", ")}</text>
  ) : null;
  const onlyInSecondText = differenceSecondFirst.length ? differenceSecondFirst.join(", ") : "—";
  return (
    <div {...VENN_PLAYGROUND_CARD.picture}>
      <svg {...VENN_PLAYGROUND_CARD.drawing}>
        <circle cx={circleAxis} {...VENN_PLAYGROUND_CARD.firstCircle} />
        <circle cx={circleBoxX} {...VENN_PLAYGROUND_CARD.secondCircle} />
        <text x={labelAxis} {...VENN_PLAYGROUND_CARD.onlyInFirstName}>
          A \ B
        </text>
        <text x={labelBoxX} {...VENN_PLAYGROUND_CARD.onlyInSecondName}>
          B \ A
        </text>
        {overlapLabel}
        <text {...VENN_PLAYGROUND_CARD.onlyInFirstItems}>{onlyInFirstText}</text>
        {overlapMembers}
        <text {...VENN_PLAYGROUND_CARD.onlyInSecondItems}>{onlyInSecondText}</text>
      </svg>
    </div>
  );
}

interface SetPickerProps {
  readonly configuration: UnionsLabConfiguration;
  readonly list: string[];
  readonly toggleIn: (setter: React.Dispatch<React.SetStateAction<string[]>>, item: string) => void;
  readonly set: React.Dispatch<React.SetStateAction<string[]>>;
  readonly axis: "setA" | "setB";
  readonly label: string;
}

/** One of the two sets, its members to switch on and off. */
export function SetPicker({ configuration, list, toggleIn, set, axis, label }: SetPickerProps) {
  const renderMemberToggle = (item: string) => {
    const isOn = list.includes(item);
    const toggleItem = () => toggleIn(set, item);
    const itemButtonClassName = lab.memberToggle({ active: isOn, shape: "mono", fill: axis });
    return (
      <button key={item} type={BUTTON_TYPE} onClick={toggleItem} className={itemButtonClassName}>
        {item}
      </button>
    );
  };
  const memberToggles = configuration.universe.map(renderMemberToggle);
  return (
    <div {...VENN_PLAYGROUND_CARD.memberBox}>
      <div className={lab.setLabel({ set: axis })}>{label}</div>
      <div className={LAB_LOOKS.wrappingRow}>{memberToggles}</div>
    </div>
  );
}
