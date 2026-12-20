"use client";

import React from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { find, map } from "lodash-es";
import type { PropertiesBadgeCopy, PropertiesTargetConfig } from "@/data/schema/properties-lab";
import type { TargetCheck } from "./prop-witness";
import { prop } from "./PropertiesLabs.styles";

interface PropTargetChecklistProps {
  readonly checks: TargetCheck[];
  readonly badges: PropertiesBadgeCopy[];
  readonly config: PropertiesTargetConfig;
}

const PROP_TARGET_CHECKLIST_OK_CHECK_MARK = { className: prop.checkMark({ ok: true }) } as const;

/** One row per badge the order mentions: must have it, or must not; ticked when the relation agrees. */
export function PropTargetChecklist({ checks, badges, config }: PropTargetChecklistProps) {
  const checkRows = map(checks, ({ isOk, isWanted, id }) => {
    const checkIcon = isOk ? <CheckCircle2 {...PROP_TARGET_CHECKLIST_OK_CHECK_MARK} /> : <Circle className={prop.checkMark()} />;
    const wantLabel = isWanted ? config.mustLabel : config.mustNotLabel;
    const checkKey = `${id}-${isWanted}`;
    return (
      <li key={checkKey} className={prop.checkItem({ ok: isOk })}>
        <span className={prop.row()}>
          {checkIcon}
          <span className={prop.badgeName()}>{find(badges, { id })?.name}</span>
        </span>
        <span className={prop.checkTag({ want: isWanted })}>{wantLabel}</span>
      </li>
    );
  });
  return <ul className={prop.checklist()}>{checkRows}</ul>;
}
