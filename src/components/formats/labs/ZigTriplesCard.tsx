"use client";

import React, { useMemo, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import type { ZigTriplesConfig } from "@/data/schema/zigzag-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { ZigStepper } from "./ZigStepper";
import { ZigTriples3D } from "./ZigTriples3D";
import { ZigTriplesReadout } from "./ZigTriplesReadout";
import { useZigPlay } from "./use-zig-play";
import { fillSlots, panText, triangle, tripleCode, tripleRow, zigPan, type Triple } from "./zig-math";
import { LAB_LOOKS, LAB_TONES, RANGE_TYPE } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { zig } from "./ZigzagLabs.styles";

const ZIG_TRIPLES_CARD_STEP_SLIDER = { type: RANGE_TYPE, min: 0, className: zig.slider({ className: "max-w-60" }) } as const;

/** Lab 3 · triples in 3D: label the rows of a new field by the pairs in zig-zag order and the columns by k, then zig-zag again. */
export function ZigTriplesCard({ config }: { readonly config: ZigTriplesConfig }) {
  const { rows, columns } = config;
  const play = useZigPlay(triangle(Math.min(rows, columns)), 0, 520);
  const [triple, setTriple] = useState<Triple>(config.start);
  const row = tripleRow(triple);
  const isInView = row < rows && triple.k < columns;
  const view = useMemo(
    () => ({ rows, columns, count: play.steps, pick: isInView ? { row, k: triple.k } : null }),
    [rows, columns, play.steps, isInView, row, triple.k],
  );
  const tag = fillSlots(config.tagTemplate, { triple: `⟨${panText(triple.pair)}, ${triple.k}⟩`, code: tripleCode(triple) });
  const max = Math.max(rows, columns) - 1;

  const changeRow = (n: number) => setTriple({ ...triple, pair: { ...triple.pair, n } });
  const changeColumn = (m: number) => setTriple({ ...triple, pair: { ...triple.pair, m } });
  const changeLayer = (k: number) => setTriple({ ...triple, k });
  const playIcon = play.isRunning ? <Pause className={LAB_LOOKS.leadingIcon} /> : <Play className={LAB_LOOKS.leadingIcon} />;
  const restartSteps = () => play.setSteps(0);
  const changeSteps = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => play.setSteps(Number(target.value));
  const pickTriple = (c: { readonly row: number; readonly k: number }) => setTriple({ pair: zigPan(c.row), k: c.k });
  const playButtonClassName = lab.toggle({ active: play.isRunning, outlined: true });
  return (
    <LabCard tone={LAB_TONES.gold} heading={config}>
      <div className={zig.row()}>
        <ZigStepper label={config.nLabel} value={triple.pair.n} max={max} onChange={changeRow} />
        <ZigStepper label={config.mLabel} value={triple.pair.m} max={max} onChange={changeColumn} />
        <ZigStepper label={config.kLabel} value={triple.k} max={max} onChange={changeLayer} />
      </div>
      <div className={zig.row()}>
        <button type={BUTTON_TYPE} onClick={play.toggle} className={playButtonClassName}>
          {playIcon}
          {config.playLabel}
        </button>
        <LabAction icon={RotateCcw} label={config.resetLabel} onClick={restartSteps} />
        <span className={lab.label()}>{config.heapsLabel}</span>
        <input
          {...ZIG_TRIPLES_CARD_STEP_SLIDER}
          max={triangle(Math.min(rows, columns))}
          value={play.steps}
          onChange={changeSteps}
          aria-label={config.heapsLabel}
        />
      </div>

      <ZigTriples3D view={view} hint={config.stageHint} tag={tag} onPick={pickTriple} />
      <ZigTriplesReadout config={config} triple={triple} count={play.steps} />
    </LabCard>
  );
}
