"use client";

import React, { useMemo, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import type { ZigTriplesConfig } from "@/data/schema/zigzag-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { ZigStepper } from "./ZigStepper";
import { ZigTriples3D } from "./ZigTriples3D";
import { ZigTriplesReadout } from "./ZigTriplesReadout";
import { useZigPlay } from "./use-zig-play";
import { fillSlots, panText, triangle, tripleCode, tripleRow, zigPan, type Triple } from "./zig-math";
import { lab } from "./lab.styles";
import { zig } from "./ZigzagLabs.styles";

/** Lab 3 · triples in 3D: label the rows of a new field by the pairs in zig-zag order and the columns by k, then zig-zag again. */
export function ZigTriplesCard({ config }: { config: ZigTriplesConfig }) {
  const { rows, columns } = config;
  const play = useZigPlay(triangle(Math.min(rows, columns)), 0, 520);
  const [triple, setTriple] = useState<Triple>(config.start);
  const row = tripleRow(triple);
  const inView = row < rows && triple.k < columns;
  const view = useMemo(
    () => ({ rows, columns, count: play.steps, pick: inView ? { row, k: triple.k } : null }),
    [rows, columns, play.steps, inView, row, triple.k]
  );
  const tag = fillSlots(config.tagTemplate, { triple: `⟨${panText(triple.pair)}, ${triple.k}⟩`, code: tripleCode(triple) });
  const max = Math.max(rows, columns) - 1;

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={zig.row()}>
        <ZigStepper label={config.nLabel} value={triple.pair.n} max={max} onChange={(n) => setTriple({ ...triple, pair: { ...triple.pair, n } })} />
        <ZigStepper label={config.mLabel} value={triple.pair.m} max={max} onChange={(m) => setTriple({ ...triple, pair: { ...triple.pair, m } })} />
        <ZigStepper label={config.kLabel} value={triple.k} max={max} onChange={(k) => setTriple({ ...triple, k })} />
      </div>
      <div className={zig.row()}>
        <button type="button" onClick={play.toggle} className={lab.toggle({ active: play.running, outlined: true })}>
          {play.running ? <Pause className="mr-1 inline h-3.5 w-3.5" /> : <Play className="mr-1 inline h-3.5 w-3.5" />}
          {config.playLabel}
        </button>
        <button type="button" onClick={() => play.setSteps(0)} className={lab.toggle({ outlined: true })}>
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
        </button>
        <span className={lab.label()}>{config.heapsLabel}</span>
        <input
          type="range"
          min={0}
          max={triangle(Math.min(rows, columns))}
          value={play.steps}
          onChange={(e) => play.setSteps(Number(e.target.value))}
          className={zig.slider({ className: "max-w-60" })}
          aria-label={config.heapsLabel}
        />
      </div>

      <ZigTriples3D view={view} hint={config.stageHint} tag={tag} onPick={(c) => setTriple({ pair: zigPan(c.row), k: c.k })} />
      <ZigTriplesReadout config={config} triple={triple} count={play.steps} />
    </section>
  );
}
