"use client";

import React from "react";
import { ArrowDown, ArrowUp, ZoomIn, ZoomOut } from "lucide-react";
import { map } from "lodash-es";
import type { CutGaugeConfig } from "@/data/schema/cuts-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { CutGauge3D } from "./CutGauge3D";
import { useCutGauge } from "./use-cut-gauge";
import { aboveNotch, squareCheck } from "./cut-gauge-math";
import { cmpQ } from "./cut-real";
import { ft } from "./cut-check-lines";
import { fill } from "./inv-math";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { cut } from "./CutsLabs.styles";

const CUT_GAUGE3_D_CARD = {
  waterStep: { className: cut.step({ tone: "water" }) },
  goldStep: { className: cut.step({ tone: "gold" }) },
} as const;

interface GaugeButtonsProps {
  readonly g: ReturnType<typeof useCutGauge>;
  readonly config: CutGaugeConfig;
  readonly zoomOut: () => void;
  readonly zoomIn: () => void;
}

/** Let the water fall or rise, and zoom the gauge in or out. */
function GaugeButtons({ g, config, zoomOut, zoomIn }: GaugeButtonsProps) {
  const isWidest = g.zoomIndex === 0;
  return (
    <div className={cut.row()}>
      <LabAction icon={ArrowDown} label={config.fallLabel} onClick={g.fall} disabled={!g.canFall} />
      <LabAction icon={ArrowUp} label={config.riseLabel} onClick={g.rise} disabled={!g.canRise} />
      <LabAction icon={ZoomOut} label={config.zoomOutLabel} onClick={zoomOut} disabled={isWidest} />
      <LabAction
        icon={ZoomIn}
        label={config.zoomInLabel}
        onClick={zoomIn}
        disabled={g.isDeepest}
        className={lab.toggle({ active: !g.isDeepest })}
      />
    </div>
  );
}

/**
 * Lab 3 · the gauge of Lake Limboto in 3D: the water line cuts the post of fraction notches. Every notch below it
 * is submerged, and however far the post is zoomed there is never a highest submerged notch.
 */
export function CutGauge3DCard({ config }: { readonly config: CutGaugeConfig }) {
  const g = useCutGauge(config);
  const n = g.texts.length;
  const topText = g.top >= 0 && g.top < n ? g.texts[g.top] : null;
  const above = topText !== null ? aboveNotch(g.topK, g.win.d, g.level) : null;
  const isWet = g.pickedFrac ? cmpQ(g.pickedFrac, g.level) < 0 : false;
  const square = g.pickedFrac ? squareCheck(g.pickedFrac, g.level) : null;
  const tag = g.picked === null ? null : fill(isWet ? config.pickIn : config.pickOut, { q: g.pickedText, level: g.levelText });

  const levelButtons = map(config.levels, ({ id, label }) => {
    const chooseLevel = () => g.pickLevel(id);
    const levelButtonClassName = lab.toggle({ active: id === g.levelId, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} aria-pressed={id === g.levelId} onClick={chooseLevel} className={levelButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  });
  const zoomOut = () => g.setZoom(g.zoomIndex - 1);
  const zoomIn = () => g.setZoom(g.zoomIndex + 1);
  const zoomButtons = map(config.zooms, ({ d, label }, i) => {
    const chooseZoom = () => g.setZoom(i);
    const zoomButtonClassName = lab.toggle({ active: i === g.zoomIndex, outlined: true });
    return (
      <button key={d} type={BUTTON_TYPE} aria-pressed={i === g.zoomIndex} onClick={chooseZoom} className={zoomButtonClassName}>
        {label}
      </button>
    );
  });
  const gaugeView = { level: g.levelPos, top: g.top, picked: g.picked };
  const topNote =
    topText !== null ? (
      <RichLine
        className={CUT_GAUGE3_D_CARD.waterStep.className}
        text={fill(config.highestLine, { q: topText, between: ft(above), level: g.levelText })}
      />
    ) : (
      <RichLine className={cut.step()} text={config.idleLine} />
    );
  const onLineText = fill(config.onLineLine, { q: g.texts[g.top + 1] ?? "", level: g.levelText });
  const onLineNote = g.isOnLine && g.top + 1 < n ? <RichLine className={CUT_GAUGE3_D_CARD.goldStep.className} text={onLineText} /> : null;
  const pickedClassName = cut.step({ tone: isWet ? "water" : "plain" });
  const squareNote = square ? (
    <>
      {" "}
      <RichMathText text={fill(config.squareLine, { q: ft(g.pickedFrac), qq: ft(square.qq), n: square.n, rel: square.rel })} />
    </>
  ) : null;
  const pickedNote = tag ? (
    <p className={pickedClassName}>
      <RichMathText text={tag} />
      {squareNote}
    </p>
  ) : null;
  const deepestNote = g.isDeepest ? <RichLine className={cut.note()} text={config.deepestNote} /> : null;

  return (
    <LabCard tone={LAB_TONES.gold} heading={config}>
      <LabelledRow className={LAB_STACKS.regular} label={config.levelsLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <div className={cut.row()}>{levelButtons}</div>
      </LabelledRow>
      <GaugeButtons g={g} config={config} zoomOut={zoomOut} zoomIn={zoomIn} />
      <LabelledRow className={LAB_STACKS.regular} label={config.zoomLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <div className={cut.row()}>{zoomButtons}</div>
      </LabelledRow>

      <CutGauge3D
        spec={g.spec}
        view={gaugeView}
        hint={config.stageHint}
        caption={fill(config.levelCaption, { level: g.levelText })}
        tag={tag}
        onPick={g.pick}
      />

      <div className={cut.panel()}>
        {topNote}
        {onLineNote}
        {pickedNote}
        {deepestNote}
      </div>
    </LabCard>
  );
}
