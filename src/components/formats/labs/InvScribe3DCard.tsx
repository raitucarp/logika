"use client";

import React, { useMemo, useState } from "react";
import { find, map } from "lodash-es";
import type { InvChecksCopy, InvMember, InvStripConfig } from "@/data/schema/inverses-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { InvScribe3D } from "./InvScribe3D";
import { fill, nameOf } from "./inv-math";
import { firstLost, homeCount, stripTrip, type StripDirection } from "./inv-strip-math";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { inv } from "./InversesLabs.styles";

interface InvScribe3DCardProps {
  config: InvStripConfig;
  checks: InvChecksCopy;
  signs: InvMember[];
  spellings: InvMember[];
}

interface ScribeState {
  tableId: string;
  dir: StripDirection;
  run: number;
  picked: number | null;
}

const DIRECTIONS: StripDirection[] = ["forth", "back"];

/** Lab 3: send a lontar strip through a table and back on the 3D writing table; a lossy table drops or swaps signs. */
export function InvScribe3DCard({ config, checks, signs, spellings }: InvScribe3DCardProps) {
  const [state, setState] = useState<ScribeState>({ tableId: config.tables[0]?.id ?? "", dir: "forth", run: 0, picked: null });
  const table = find(config.tables, { id: state.tableId }) ?? config.tables[0];
  const trip = useMemo(() => stripTrip(table, state.dir), [table, state.dir]);
  const tags = useMemo(() => [config.rowTags.source, config.rowTags.middle, config.rowTags.result], [config.rowTags]);
  const forth = state.dir === "forth";
  const [poolA, poolB] = forth ? [signs, spellings] : [spellings, signs];
  const lost = firstLost(trip);
  const verdict = lost < 0
    ? config.allHome
    : fill(config.lost, { i: lost + 1, a: nameOf(poolA, trip.source[lost]), c: nameOf(poolA, trip.result[lost]) });
  const tag = state.picked === null
    ? null
    : fill(config.tripTemplate, {
      a: trip.source[state.picked] ?? "?",
      b: trip.middle[state.picked] ?? "?",
      c: trip.result[state.picked] ?? "?",
    });
  const set = (next: Partial<ScribeState>) => setState((s) => ({ ...s, picked: null, ...next }));

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className="space-y-2">
        <div className={prop.row()}>
          <span className={lab.label()}>{config.tablesLabel}</span>
          {map(config.tables, (t) => (
            <button key={t.id} type="button" onClick={() => set({ tableId: t.id })} className={lab.toggle({ active: t.id === table.id, shape: "pill" })}>{t.label}</button>
          ))}
        </div>
        <div className={prop.row()}>
          <span className={lab.label()}>{config.directionLabel}</span>
          <div className={lab.segment()}>
            {map(DIRECTIONS, (d) => (
              <button key={d} type="button" onClick={() => set({ dir: d })} className={lab.segmentItem({ active: state.dir === d })}>
                <RichMathText text={d === "forth" ? config.forthLabel : config.backLabel} />
              </button>
            ))}
          </div>
          <button type="button" onClick={() => set({ run: state.run + 1 })} className={lab.toggle({ shape: "pill", outlined: true })}>{config.replayLabel}</button>
        </div>
      </div>
      <p className={prop.note()}><RichMathText text={table.note} /></p>

      <InvScribe3D trip={trip} tags={tags} run={state.run} picked={state.picked} hint={config.stageHint} tag={tag} onPick={(slot) => setState((s) => ({ ...s, picked: slot }))} />

      <div className={prop.layout()}>
        <div className={inv.texBox()}>
          <div><MathTex tex={forth ? checks.leftLawTex : checks.rightLawTex} /></div>
          <div className="text-ink-muted">{fill(config.scoreTemplate, { n: homeCount(trip), total: trip.source.length })}</div>
          <div className="text-ink-muted">{map(trip.source, (a) => nameOf(poolA, a)).join(" · ")}</div>
          <div className="text-ink-muted">{map(trip.middle, (b) => nameOf(poolB, b)).join(" · ")}</div>
        </div>
        <p className={inv.verdict({ ok: lost < 0 })}><RichMathText text={verdict} /></p>
      </div>
    </section>
  );
}
