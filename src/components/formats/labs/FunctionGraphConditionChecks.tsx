"use client";

import React from "react";
import { PiCheckCircleBold, PiXCircleBold } from "react-icons/pi";
import { find, isEmpty, join, map } from "lodash-es";
import type { FunctionGraphClothConfiguration, FunctionGraphMember } from "@/data/schema/function-graphs-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fillSlots, type FunctionalCheck } from "./function-graph-graph-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { functionGraph } from "./FunctionGraphsLabs.styles";
import type { DoubleColumn } from "./function-graph-graph-math";

const CHECK_CHECK_WORDS = { className: "space-y-0.5" } as const;

interface CheckProps {
  readonly isOk: boolean;
  readonly label: string;
  readonly detail: string;
}

/** One condition of the proposition with its live status; a broken one names every witness column. */
function Check({ isOk, label, detail }: CheckProps) {
  const Icon = isOk ? PiCheckCircleBold : PiXCircleBold;
  return (
    <li className={functionGraph.check({ ok: isOk })}>
      <Icon className={functionGraph.checkIcon({ ok: isOk })} />
      <span {...CHECK_CHECK_WORDS}>
        <span className={LAB_LOOKS.name}>
          <RichMathText text={label} />
        </span>
        <span className={LAB_LOOKS.subtitle}>
          <RichMathText text={detail} />
        </span>
      </span>
    </li>
  );
}

interface FunctionGraphConditionChecksProps {
  readonly configuration: FunctionGraphClothConfiguration;
  readonly check: FunctionalCheck;
  readonly domain: FunctionGraphMember[];
}

/** Both conditions of the proposition, read off the cloth column by column, and the verdict. */
export function FunctionGraphConditionChecks({ configuration, check, domain }: FunctionGraphConditionChecksProps) {
  const nameOf = (x: string) => find(domain, { id: x })?.name ?? x;
  const isUniqueOk = isEmpty(check.doubles);
  const isTotalOk = isEmpty(check.empties);
  const fillSlotsDouble = ({ x, yValues }: DoubleColumn) =>
    fillSlots(configuration.uniqueBreak, { x, name: nameOf(x), y: yValues[0], z: yValues[1] });
  const uniqueDetail = isUniqueOk ? configuration.uniqueOk : join(map(check.doubles, fillSlotsDouble), " ");
  const fillSlotsEmpty = (x: string) => fillSlots(configuration.totalBreak, { x, name: nameOf(x) });
  const totalDetail = isTotalOk ? configuration.totalOk : join(map(check.empties, fillSlotsEmpty), " ");

  const verdictText = check.isFunction ? configuration.verdictYes : configuration.verdictNo;
  return (
    <LabelledRow
      className={LAB_STACKS.regular}
      label={configuration.conditionsLabel}
      labelClassName={LAB_LOOKS.smallCapsLabel}
    >
      <ul className={functionGraph.checks()}>
        <Check isOk={isUniqueOk} label={configuration.uniqueLabel} detail={uniqueDetail} />
        <Check isOk={isTotalOk} label={configuration.totalLabel} detail={totalDetail} />
      </ul>
      <RichLine className={functionGraph.verdict({ ok: check.isFunction })} text={verdictText} />
    </LabelledRow>
  );
}
