"use client";

import React from "react";
import { map } from "lodash-es";
import type { DoorView } from "./enm-answer";
import { enm } from "./EnumerationLabs.styles";

interface EnmDoorStripProps {
  readonly doors: DoorView[];
  readonly picked: number | null;
  readonly stairLabel: string;
  readonly onPick: (x: number) => void;
}

/** The gallery of the longhouse: each bilik door with its turn badge above it; the staircase runs down from door 0. */
export function EnmDoorStrip({ doors, picked, stairLabel, onPick }: EnmDoorStripProps) {
  const doorColumns = map(doors, ({ badge, x, tone }) => {
    const badgeText = badge.text || "·";
    const pickDoor = () => onPick(x);
    const doorStair = x === 0 ? <span className={enm.stair()}>{stairLabel}</span> : <span className="h-10 w-full" />;
    return (
      <div key={x} className={enm.doorCol()}>
        <span className={enm.badge({ tone: badge.tone })}>{badgeText}</span>
        <button type="button" onClick={pickDoor} className={enm.door({ tone, picked: picked === x })} aria-label={String(x)}>
          {x}
        </button>
        {doorStair}
      </div>
    );
  });
  return (
    <div className={enm.gallery()}>
      <div className={enm.doors()}>
        {doorColumns}
      </div>
    </div>
  );
}
