"use client";

import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { map } from "lodash-es";
import type { CutCheckConfig } from "@/data/schema/cuts-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import type { CutFocus } from "./use-cut-check";
import { clauseLines } from "./cut-check-lines";
import type { checkCut } from "./cut-check";
import { cut } from "./CutsLabs.styles";

interface CutCheckListProps {
  readonly config: CutCheckConfig;
  readonly result: ReturnType<typeof checkCut>;
  readonly focus: CutFocus;
  readonly onFocus: (f: CutFocus) => void;
}

/** The three tests of a cut, each a button that draws its witnesses on the line above. */
export function CutCheckList({ config, result, focus, onFocus }: CutCheckListProps) {
  const lines = clauseLines(config, result);
  const rows: { id: CutFocus; label: string }[] = [
    { id: "one", label: config.nonEmpty.label },
    { id: "two", label: config.initial.label },
    { id: "three", label: config.noMax.label },
  ];
  const checkButtons = map(rows, ({ id, label }) => {
    const l = lines[id];
    const Icon = l.tone === "ok" ? CheckCircle2 : XCircle;
    const focusRow = () => onFocus(id);
    const checkClassName = cut.check({
      tone: l.tone,
      className: `w-full cursor-pointer text-left transition-shadow hover:ring-2 hover:ring-gold/60 ${focus === id ? "ring-2 ring-gold" : ""}`,
    });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={focusRow} aria-pressed={focus === id} className={checkClassName}>
        <Icon className={cut.checkIcon({ tone: l.tone })} />
        <span>
          <span className={cut.checkLabel()}>{label}</span>
          <RichMathText text={l.text} />
        </span>
      </button>
    );
  });
  return <div className={cut.panel()}>{checkButtons}</div>;
}
