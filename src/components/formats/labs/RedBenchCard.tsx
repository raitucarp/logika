"use client";

import React from "react";
import { PiArrowCounterClockwiseBold } from "react-icons/pi";
import { map } from "lodash-es";
import type { RedBenchConfiguration, RedBinId } from "@/data/schema/reduction-lab";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { RedBenchSlip, SLIP_MIME } from "./RedBenchSlip";
import { RedBenchDetail } from "./RedBenchDetail";
import { fill } from "./inverse-math-text";
import { useRedBench } from "./use-red-bench";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { red } from "./ReductionLabs.styles";
import type { RedArgument } from "@/data/schema/reduction-lab-bench";

interface RenderBinBoxInput {
  id: RedBinId;
  label: string;
  note: string;
}

const RED_BENCH_CARD = {
  binTitle: { className: "text-sm font-bold text-ink" },
  binNote: { className: "text-xs text-ink-muted" },
  rulesTitle: { className: "mb-2 font-semibold text-ink" },
} as const;

const renderRuleLine = (tex: string) => <FormulaBox key={tex} className={red.texBox()} tex={tex} />;

interface RedBenchCardProps {
  readonly configuration: RedBenchConfiguration;
}

/**
 * Lab 2 · Wak Dolah's direction bench: each slip is a claimed argument (a map between two sets). Sort it
 * into "proves non-enumerable" (a surjection onto a known non-enumerable set, or an injection out of one)
 * or "proves nothing" (the map runs the wrong way, or lacks the property it leans on).
 */
export function RedBenchCard({ configuration }: RedBenchCardProps) {
  const bench = useRedBench(configuration.arguments);
  const { state, score, chosen } = bench;
  const drop = (bin: RedBinId) => (event: React.DragEvent) => {
    event.preventDefault();
    const id = event.dataTransfer.getData(SLIP_MIME);
    if (id) bench.place(id, bin);
  };
  const over = (bin: RedBinId) => (event: React.DragEvent) => {
    event.preventDefault();
    bench.setHot(bin);
  };
  const slip = (argument: (typeof configuration.arguments)[number], isPlaced: boolean) => {
    const isSlipRight = isPlaced ? bench.isRight(argument) : null;
    return (
      <RedBenchSlip
        key={argument.id}
        argument={argument}
        isChosen={state.chosen === argument.id}
        isRight={isSlipRight}
        onChoose={bench.choose}
      />
    );
  };

  const ruleLines = map(configuration.rulesTex, renderRuleLine);
  const renderTraySlip = (argument: RedArgument) => slip(argument, false);
  const traySlips =
    bench.tray.length === 0 ? (
      <span className={lab.label()}>{configuration.trayEmpty}</span>
    ) : (
      map(bench.tray, renderTraySlip)
    );
  const renderBinBox = ({ id, label, note }: RenderBinBoxInput) => {
    const clearHot = () => bench.setHot(null);
    const createBinSlip = (argument: RedArgument) => slip(argument, true);
    const binSlips = map(bench.inBin(id), createBinSlip);
    return (
      <div
        key={id}
        onDragOver={over(id)}
        onDragLeave={clearHot}
        onDrop={drop(id)}
        className={red.bin({ tone: id, hot: state.hot === id })}
      >
        <RichLine className={RED_BENCH_CARD.binTitle.className} text={label} />
        <RichLine className={RED_BENCH_CARD.binNote.className} text={note} />
        <div className={red.row()}>{binSlips}</div>
      </div>
    );
  };
  const binBoxes = map(configuration.bins, renderBinBox);
  const chosenBin = chosen ? (state.placed[chosen.id] ?? null) : null;
  const chosenDetail = chosen ? (
    <RedBenchDetail
      configuration={configuration}
      argument={chosen}
      bin={chosenBin}
      isRight={bench.isRight(chosen)}
      onPlace={bench.place}
      onReturn={bench.unplace}
    />
  ) : null;
  const scoreText = score.right === score.total ? configuration.allRightLine : fill(configuration.scoreLine, score);
  const scoreVerdictClassName = red.verdict({ ok: score.right === score.placed, className: "flex-1" });
  return (
    <LabCard tone={LAB_TONES.gold} heading={configuration}>
      <div className={red.note()}>
        <RichLine className={RED_BENCH_CARD.rulesTitle.className} text={configuration.rulesTitle} />
        <div className={LAB_STACKS.closest}>{ruleLines}</div>
      </div>

      <LabelledRow
        className={LAB_STACKS.regular}
        label={configuration.trayLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        <div className={red.tray()}>{traySlips}</div>
        <p className={LAB_LOOKS.centredLabel}>{configuration.dragHint}</p>
      </LabelledRow>

      <div className={red.layout()}>
        <div className={red.bins()}>{binBoxes}</div>
        {chosenDetail}
      </div>

      <div className={red.row()}>
        <RichLine className={scoreVerdictClassName} text={scoreText} />
        <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.resetLabel} onClick={bench.reset} />
      </div>
    </LabCard>
  );
}
