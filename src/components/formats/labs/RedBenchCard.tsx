"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import { map } from "lodash-es";
import type { RedBenchConfig, RedBinId } from "@/data/schema/reduction-lab";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { RedBenchSlip, SLIP_MIME } from "./RedBenchSlip";
import { RedBenchDetail } from "./RedBenchDetail";
import { fill } from "./inv-math";
import { useRedBench } from "./use-red-bench";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { red } from "./ReductionLabs.styles";

const RED_BENCH_CARD = {
  binTitle: { className: "text-sm font-bold text-ink" },
  binNote: { className: "text-xs text-ink-muted" },
  rulesTitle: { className: "mb-2 font-semibold text-ink" },
} as const;

/**
 * Lab 2 · Wak Dolah's direction bench: each slip is a claimed argument (a map between two sets). Sort it
 * into "proves non-enumerable" (a surjection onto a known non-enumerable set, or an injection out of one)
 * or "proves nothing" (the map runs the wrong way, or lacks the property it leans on).
 */
export function RedBenchCard({ config }: { readonly config: RedBenchConfig }) {
  const bench = useRedBench(config.arguments);
  const { state, score, chosen } = bench;
  const drop = (bin: RedBinId) => (e: React.DragEvent) => {
    e.preventDefault();
    const id = e.dataTransfer.getData(SLIP_MIME);
    if (id) bench.place(id, bin);
  };
  const over = (bin: RedBinId) => (e: React.DragEvent) => {
    e.preventDefault();
    bench.setHot(bin);
  };
  const slip = (a: (typeof config.arguments)[number], isPlaced: boolean) => {
    const isSlipRight = isPlaced ? bench.isRight(a) : null;
    return <RedBenchSlip key={a.id} arg={a} isChosen={state.chosen === a.id} isRight={isSlipRight} onChoose={bench.choose} />;
  };

  const ruleLines = map(config.rulesTex, (tex) => <FormulaBox key={tex} className={red.texBox()} tex={tex} />);
  const traySlips =
    bench.tray.length === 0 ? <span className={lab.label()}>{config.trayEmpty}</span> : map(bench.tray, (a) => slip(a, false));
  const binBoxes = map(config.bins, ({ id, label, note }) => {
    const clearHot = () => bench.setHot(null);
    const binSlips = map(bench.inBin(id), (a) => slip(a, true));
    return (
      <div key={id} onDragOver={over(id)} onDragLeave={clearHot} onDrop={drop(id)} className={red.bin({ tone: id, hot: state.hot === id })}>
        <RichLine className={RED_BENCH_CARD.binTitle.className} text={label} />
        <RichLine className={RED_BENCH_CARD.binNote.className} text={note} />
        <div className={red.row()}>{binSlips}</div>
      </div>
    );
  });
  const chosenBin = chosen ? (state.placed[chosen.id] ?? null) : null;
  const chosenDetail = chosen ? (
    <RedBenchDetail
      config={config}
      arg={chosen}
      bin={chosenBin}
      isRight={bench.isRight(chosen)}
      onPlace={bench.place}
      onReturn={bench.unplace}
    />
  ) : null;
  const scoreText = score.right === score.total ? config.allRightLine : fill(config.scoreLine, score);
  const scoreVerdictClassName = red.verdict({ ok: score.right === score.placed, className: "flex-1" });
  return (
    <LabCard tone={LAB_TONES.gold} heading={config}>
      <div className={red.note()}>
        <RichLine className={RED_BENCH_CARD.rulesTitle.className} text={config.rulesTitle} />
        <div className={LAB_STACKS.closest}>{ruleLines}</div>
      </div>

      <LabelledRow className={LAB_STACKS.regular} label={config.trayLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <div className={red.tray()}>{traySlips}</div>
        <p className={LAB_LOOKS.centredLabel}>{config.dragHint}</p>
      </LabelledRow>

      <div className={red.layout()}>
        <div className={red.bins()}>{binBoxes}</div>
        {chosenDetail}
      </div>

      <div className={red.row()}>
        <RichLine className={scoreVerdictClassName} text={scoreText} />
        <LabAction icon={RotateCcw} label={config.resetLabel} onClick={bench.reset} />
      </div>
    </LabCard>
  );
}
