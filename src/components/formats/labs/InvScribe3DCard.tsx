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
  readonly config: InvStripConfig;
  readonly checks: InvChecksCopy;
  readonly signs: InvMember[];
  readonly spellings: InvMember[];
}

interface ScribeState {
  readonly tableId: string;
  readonly dir: StripDirection;
  readonly run: number;
  readonly picked: number | null;
}

const DIRECTIONS: StripDirection[] = ["forth", "back"];

/** Lab 3: send a lontar strip through a table and back on the 3D writing table; a lossy table drops or swaps signs. */
export function InvScribe3DCard({ config, checks, signs, spellings }: InvScribe3DCardProps) {
  const [state, setState] = useState<ScribeState>({ tableId: config.tables[0]?.id ?? "", dir: "forth", run: 0, picked: null });
  const table = find(config.tables, { id: state.tableId }) ?? config.tables[0];
  const trip = useMemo(() => stripTrip(table, state.dir), [table, state.dir]);
  const tags = useMemo(() => [config.rowTags.source, config.rowTags.middle, config.rowTags.result], [config.rowTags]);
  const isForth = state.dir === "forth";
  const [poolA, poolB] = isForth ? [signs, spellings] : [spellings, signs];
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

  const tableButtons = map(config.tables, ({ id, label }) => {
    const chooseTable = () => set({ tableId: id });
    return (
      <button key={id} type="button" onClick={chooseTable} className={lab.toggle({ active: id === table.id, shape: "pill" })}>{label}</button>
    );
  });
  const directionTabs = map(DIRECTIONS, (d) => {
    const chooseDirection = () => set({ dir: d });
    const directionLabel = d === "forth" ? config.forthLabel : config.backLabel;
    return (
      <button key={d} type="button" onClick={chooseDirection} className={lab.segmentItem({ active: state.dir === d })}>
        <RichMathText text={directionLabel} />
      </button>
    );
  });
  const runAgain = () => set({ run: state.run + 1 });
  const pickSlot = (slot: number) => setState((s) => ({ ...s, picked: slot }));
  const lawTex = isForth ? checks.leftLawTex : checks.rightLawTex;
  const sourceNames = map(trip.source, (a) => nameOf(poolA, a)).join(" · ");
  const middleNames = map(trip.middle, (b) => nameOf(poolB, b)).join(" · ");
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
          {tableButtons}
        </div>
        <div className={prop.row()}>
          <span className={lab.label()}>{config.directionLabel}</span>
          <div className={lab.segment()}>
            {directionTabs}
          </div>
          <button type="button" onClick={runAgain} className={lab.toggle({ shape: "pill", outlined: true })}>{config.replayLabel}</button>
        </div>
      </div>
      <p className={prop.note()}><RichMathText text={table.note} /></p>

      <InvScribe3D trip={trip} tags={tags} run={state.run} picked={state.picked} hint={config.stageHint} tag={tag} onPick={pickSlot} />

      <div className={prop.layout()}>
        <div className={inv.texBox()}>
          <div><MathTex tex={lawTex} /></div>
          <div className="text-ink-muted">{fill(config.scoreTemplate, { n: homeCount(trip), total: trip.source.length })}</div>
          <div className="text-ink-muted">{sourceNames}</div>
          <div className="text-ink-muted">{middleNames}</div>
        </div>
        <p className={inv.verdict({ ok: lost < 0 })}><RichMathText text={verdict} /></p>
      </div>
    </section>
  );
}
