"use client";

import React from "react";
import { PiCheckCircleBold, PiCircleBold } from "react-icons/pi";
import { find, map } from "lodash-es";
import type { PropertiesBadgeCopy, PropertiesTargetConfiguration } from "@/data/schema/properties-lab";
import type { TargetCheck } from "./prop-witness";
import { prop } from "./PropertiesLabs.styles";

interface PropTargetChecklistProps {
  readonly checks: TargetCheck[];
  readonly badges: PropertiesBadgeCopy[];
  readonly configuration: PropertiesTargetConfiguration;
}

const PROP_TARGET_CHECKLIST_OK_CHECK_MARK = { className: prop.checkMark({ ok: true }) } as const;

/** One row per badge the order mentions: must have it, or must not; ticked when the relation agrees. */
export function PropTargetChecklist({ checks, badges, configuration }: PropTargetChecklistProps) {
  const renderCheck = ({ isOk, isWanted, id }: TargetCheck) => {
    const checkIcon = isOk ? (
      <PiCheckCircleBold {...PROP_TARGET_CHECKLIST_OK_CHECK_MARK} />
    ) : (
      <PiCircleBold className={prop.checkMark()} />
    );
    const wantLabel = isWanted ? configuration.mustLabel : configuration.mustNotLabel;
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
  };
  const checkRows = map(checks, renderCheck);
  return <ul className={prop.checklist()}>{checkRows}</ul>;
}
