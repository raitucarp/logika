"use client";

import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { map } from "lodash-es";
import type { CutCheckConfig } from "@/data/schema/cuts-lab";
import { RichMathText } from "@/components/RichMathText";
import type { CutFocus } from "./use-cut-check";
import { clauseLines } from "./cut-check-lines";
import type { checkCut } from "./cut-check";
import { cut } from "./CutsLabs.styles";

interface CutCheckListProps {
  config: CutCheckConfig;
  result: ReturnType<typeof checkCut>;
  focus: CutFocus;
  onFocus: (f: CutFocus) => void;
}

/** The three tests of a cut, each a button that draws its witnesses on the line above. */
export function CutCheckList({ config, result, focus, onFocus }: CutCheckListProps) {
  const lines = clauseLines(config, result);
  const rows: { id: CutFocus; label: string }[] = [
    { id: "one", label: config.nonEmpty.label },
    { id: "two", label: config.initial.label },
    { id: "three", label: config.noMax.label },
  ];
  return (
    <div className={cut.panel()}>
      {map(rows, (r) => {
        const l = lines[r.id];
        const Icon = l.tone === "ok" ? CheckCircle2 : XCircle;
        return (
          <button
            key={r.id}
            type="button"
            onClick={() => onFocus(r.id)}
            aria-pressed={focus === r.id}
            className={cut.check({ tone: l.tone, className: `w-full cursor-pointer text-left transition-shadow hover:ring-2 hover:ring-gold/60 ${focus === r.id ? "ring-2 ring-gold" : ""}` })}
          >
            <Icon className={cut.checkIcon({ tone: l.tone })} />
            <span>
              <span className={cut.checkLabel()}>{r.label}</span>
              <RichMathText text={l.text} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
