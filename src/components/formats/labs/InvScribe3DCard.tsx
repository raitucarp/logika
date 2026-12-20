"use client";

import React, { useMemo, useState } from "react";
import { find, map } from "lodash-es";
import type { InvChecksCopy, InvMember, InvStripConfig } from "@/data/schema/inverses-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { InvScribe3D } from "./InvScribe3D";
import { fill, nameOf } from "./inv-math";
import { firstLost, homeCount, stripTrip, type StripDirection } from "./inv-strip-math";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_STACKS, LAB_TONES } from "./lab-looks";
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

const INV_SCRIBE3_D_CARD_SCORE = { className: "text-ink-muted" } as const;

/** Lab 3: send a lontar strip through a table and back on the 3D writing table; a lossy table drops or swaps signs. */
export function InvScribe3DCard({ config, checks, signs, spellings }: InvScribe3DCardProps) {
  const [state, setState] = useState<ScribeState>({ tableId: config.tables[0]?.id ?? "", dir: "forth", run: 0, picked: null });
  const table = find(config.tables, { id: state.tableId }) ?? config.tables[0];
  const trip = useMemo(() => stripTrip(table, state.dir), [table, state.dir]);
  const tags = useMemo(() => [config.rowTags.source, config.rowTags.middle, config.rowTags.result], [config.rowTags]);
  const isForth = state.dir === "forth";
  const [poolA, poolB] = isForth ? [signs, spellings] : [spellings, signs];
  const lost = firstLost(trip);
  const verdict =
    lost < 0
      ? config.allHome
      : fill(config.lost, { i: lost + 1, a: nameOf(poolA, trip.source[lost]), c: nameOf(poolA, trip.result[lost]) });
  const tag =
    state.picked === null
      ? null
      : fill(config.tripTemplate, {
          a: trip.source[state.picked] ?? "?",
          b: trip.middle[state.picked] ?? "?",
          c: trip.result[state.picked] ?? "?",
        });
  const set = (next: Partial<ScribeState>) => setState((s) => ({ ...s, picked: null, ...next }));

  const tableButtons = map(config.tables, ({ id, label }) => {
    const chooseTable = () => set({ tableId: id });
    const tableButtonClassName = lab.toggle({ active: id === table.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseTable} className={tableButtonClassName}>
        {label}
      </button>
    );
  });
  const directionTabs = map(DIRECTIONS, (d) => {
    const chooseDirection = () => set({ dir: d });
    const directionLabel = d === "forth" ? config.forthLabel : config.backLabel;
    return (
      <button key={d} type={BUTTON_TYPE} onClick={chooseDirection} className={lab.segmentItem({ active: state.dir === d })}>
        <RichMathText text={directionLabel} />
      </button>
    );
  });
  const runAgain = () => set({ run: state.run + 1 });
  const pickSlot = (slot: number) => setState((s) => ({ ...s, picked: slot }));
  const lawTex = isForth ? checks.leftLawTex : checks.rightLawTex;
  const sourceNames = map(trip.source, (a) => nameOf(poolA, a)).join(" · ");
  const middleNames = map(trip.middle, (b) => nameOf(poolB, b)).join(" · ");
  const homeVerdictClassName = inv.verdict({ ok: lost < 0 });
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <div className={LAB_STACKS.regular}>
        <LabelledRow className={prop.row()} label={config.tablesLabel}>
          {tableButtons}
        </LabelledRow>
        <LabelledRow className={prop.row()} label={config.directionLabel}>
          <div className={lab.segment()}>{directionTabs}</div>
          <button type={BUTTON_TYPE} onClick={runAgain} className={LAB_BUTTONS.outlined}>
            {config.replayLabel}
          </button>
        </LabelledRow>
      </div>
      <RichLine className={prop.note()} text={table.note} />

      <InvScribe3D trip={trip} tags={tags} run={state.run} picked={state.picked} hint={config.stageHint} tag={tag} onPick={pickSlot} />

      <div className={prop.layout()}>
        <div className={inv.texBox()}>
          <FormulaBox tex={lawTex} />
          <div {...INV_SCRIBE3_D_CARD_SCORE}>{fill(config.scoreTemplate, { n: homeCount(trip), total: trip.source.length })}</div>
          <div {...INV_SCRIBE3_D_CARD_SCORE}>{sourceNames}</div>
          <div {...INV_SCRIBE3_D_CARD_SCORE}>{middleNames}</div>
        </div>
        <RichLine className={homeVerdictClassName} text={verdict} />
      </div>
    </LabCard>
  );
}
