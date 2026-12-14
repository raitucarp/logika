"use client";

import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { find, isEmpty, join, map } from "lodash-es";
import type { FngClothConfig, FngMember } from "@/data/schema/function-graphs-lab";
import { RichMathText } from "@/components/RichMathText";
import { fillSlots, type FunctionalCheck } from "./fng-graph-math";
import { lab } from "./lab.styles";
import { fng } from "./FunctionGraphsLabs.styles";

/** One condition of the proposition with its live status; a broken one names every witness column. */
function Check({ ok, label, detail }: { ok: boolean; label: string; detail: string }) {
  const Icon = ok ? CheckCircle2 : XCircle;
  return (
    <li className={fng.check({ ok })}>
      <Icon className={fng.checkIcon({ ok })} />
      <span className="space-y-0.5">
        <span className="block font-semibold text-ink"><RichMathText text={label} /></span>
        <span className="block text-xs text-ink-soft"><RichMathText text={detail} /></span>
      </span>
    </li>
  );
}

/** Both conditions of the proposition, read off the cloth column by column, and the verdict. */
export function FngConditionChecks({ config, check, domain }: { config: FngClothConfig; check: FunctionalCheck; domain: FngMember[] }) {
  const nameOf = (x: string) => find(domain, { id: x })?.name ?? x;
  const uniqueOk = isEmpty(check.doubles);
  const totalOk = isEmpty(check.empties);
  const uniqueDetail = uniqueOk
    ? config.uniqueOk
    : join(map(check.doubles, (d) => fillSlots(config.uniqueBreak, { x: d.x, name: nameOf(d.x), y: d.ys[0], z: d.ys[1] })), " ");
  const totalDetail = totalOk ? config.totalOk : join(map(check.empties, (x) => fillSlots(config.totalBreak, { x, name: nameOf(x) })), " ");

  return (
    <div className="space-y-2">
      <span className={lab.label({ size: "xs", caps: true })}>{config.conditionsLabel}</span>
      <ul className={fng.checks()}>
        <Check ok={uniqueOk} label={config.uniqueLabel} detail={uniqueDetail} />
        <Check ok={totalOk} label={config.totalLabel} detail={totalDetail} />
      </ul>
      <p className={fng.verdict({ ok: check.isFunction })}>
        <RichMathText text={check.isFunction ? config.verdictYes : config.verdictNo} />
      </p>
    </div>
  );
}
