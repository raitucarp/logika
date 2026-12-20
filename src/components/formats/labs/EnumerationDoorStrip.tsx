"use client";

import React from "react";
import { map } from "lodash-es";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import type { DoorView } from "./enumeration-answer";
import { enumeration } from "./EnumerationLabs.styles";

interface EnumerationDoorStripProps {
  readonly doors: DoorView[];
  readonly picked: number | null;
  readonly stairLabel: string;
  readonly onPick: (x: number) => void;
}

const ENUMERATION_DOOR_STRIP_EMPTY_DOOR = { className: "h-10 w-full" } as const;

/** The gallery of the longhouse: each bilik door with its turn badge above it; the staircase runs down from door 0. */
export function EnumerationDoorStrip({ doors, picked, stairLabel, onPick }: EnumerationDoorStripProps) {
  const renderDoorColumn = ({ badge, x, tone }: DoorView) => {
    const badgeText = badge.text || "·";
    const pickDoor = () => onPick(x);
    const doorStair =
      x === 0 ? (
        <span className={enumeration.stair()}>{stairLabel}</span>
      ) : (
        <span {...ENUMERATION_DOOR_STRIP_EMPTY_DOOR} />
      );
    return (
      <div key={x} className={enumeration.doorColumn()}>
        <span className={enumeration.badge({ tone: badge.tone })}>{badgeText}</span>
        <button
          type={BUTTON_TYPE}
          onClick={pickDoor}
          className={enumeration.door({ tone, picked: picked === x })}
          aria-label={String(x)}
        >
          {x}
        </button>
        {doorStair}
      </div>
    );
  };
  const doorColumns = map(doors, renderDoorColumn);
  return (
    <div className={enumeration.gallery()}>
      <div className={enumeration.doors()}>{doorColumns}</div>
    </div>
  );
}
