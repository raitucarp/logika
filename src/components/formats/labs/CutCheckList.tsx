"use client";

import React from "react";
import { PiCheckCircleBold, PiXCircleBold } from "react-icons/pi";
import { map } from "lodash-es";
import type { CutCheckConfiguration } from "@/data/schema/cuts-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import type { CutFocus } from "./use-cut-check";
import { clauseLines } from "./cut-check-lines";
import type { checkCut } from "./cut-check";
import { cut } from "./CutsLabs.styles";

interface RenderRowInput {
  id: CutFocus;
  label: string;
}

interface CutCheckListProps {
  readonly configuration: CutCheckConfiguration;
  readonly result: ReturnType<typeof checkCut>;
  readonly focus: CutFocus;
  readonly onFocus: (focus: CutFocus) => void;
}

/** The three tests of a cut, each a button that draws its witnesses on the line above. */
export function CutCheckList({ configuration, result, focus, onFocus }: CutCheckListProps) {
  const lines = clauseLines(configuration, result);
  const rows: { id: CutFocus; label: string }[] = [
    { id: "one", label: configuration.nonEmpty.label },
    { id: "two", label: configuration.initial.label },
    { id: "three", label: configuration.noMax.label },
  ];
  const renderRow = ({ id, label }: RenderRowInput) => {
    const line = lines[id];
    const Icon = line.tone === "ok" ? PiCheckCircleBold : PiXCircleBold;
    const focusRow = () => onFocus(id);
    const checkClassName = cut.check({
      tone: line.tone,
      className: `w-full cursor-pointer text-left transition-shadow hover:ring-2 hover:ring-gold/60 ${focus === id ? "ring-2 ring-gold" : ""}`,
    });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={focusRow} aria-pressed={focus === id} className={checkClassName}>
        <Icon className={cut.checkIcon({ tone: line.tone })} />
        <span>
          <span className={cut.checkLabel()}>{label}</span>
          <RichMathText text={line.text} />
        </span>
      </button>
    );
  };
  const checkButtons = map(rows, renderRow);
  return <div className={cut.panel()}>{checkButtons}</div>;
}
