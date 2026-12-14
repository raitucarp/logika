"use client";

import React from "react";
import { map } from "lodash-es";
import type { DoorView } from "./enm-answer";
import { enm } from "./EnumerationLabs.styles";

interface EnmDoorStripProps {
  doors: DoorView[];
  picked: number | null;
  stairLabel: string;
  onPick: (x: number) => void;
}

/** The gallery of the longhouse: each bilik door with its turn badge above it; the staircase runs down from door 0. */
export function EnmDoorStrip({ doors, picked, stairLabel, onPick }: EnmDoorStripProps) {
  return (
    <div className={enm.gallery()}>
      <div className={enm.doors()}>
        {map(doors, (d) => (
          <div key={d.x} className={enm.doorCol()}>
            <span className={enm.badge({ tone: d.badge.tone })}>{d.badge.text || "·"}</span>
            <button type="button" onClick={() => onPick(d.x)} className={enm.door({ tone: d.tone, picked: picked === d.x })} aria-label={String(d.x)}>
              {d.x}
            </button>
            {d.x === 0 ? <span className={enm.stair()}>{stairLabel}</span> : <span className="h-10 w-full" />}
          </div>
        ))}
      </div>
    </div>
  );
}
