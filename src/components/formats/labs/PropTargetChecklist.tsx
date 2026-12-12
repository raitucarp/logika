"use client";

import React from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { find, map } from "lodash-es";
import type { PropertiesBadgeCopy, PropertiesTargetConfig } from "@/data/schema/properties-lab";
import type { TargetCheck } from "./prop-witness";
import { prop } from "./PropertiesLabs.styles";

interface PropTargetChecklistProps {
  checks: TargetCheck[];
  badges: PropertiesBadgeCopy[];
  config: PropertiesTargetConfig;
}

/** One row per badge the order mentions: must have it, or must not; ticked when the relation agrees. */
export function PropTargetChecklist({ checks, badges, config }: PropTargetChecklistProps) {
  return (
    <ul className={prop.checklist()}>
      {map(checks, (c) => (
        <li key={`${c.id}-${c.want}`} className={prop.checkItem({ ok: c.ok })}>
          <span className={prop.row()}>
            {c.ok ? <CheckCircle2 className={prop.checkMark({ ok: true })} /> : <Circle className={prop.checkMark()} />}
            <span className={prop.badgeName()}>{find(badges, { id: c.id })?.name}</span>
          </span>
          <span className={prop.checkTag({ want: c.want })}>{c.want ? config.mustLabel : config.mustNotLabel}</span>
        </li>
      ))}
    </ul>
  );
}
