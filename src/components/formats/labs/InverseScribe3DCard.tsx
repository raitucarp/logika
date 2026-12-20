"use client";

import { useMemo, useState } from "react";
import { find, map } from "lodash-es";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { InverseScribe3D } from "./InverseScribe3D";
import { fill, nameOf } from "./inverse-math-text";
import { firstLost, homeCount, stripTrip, type StripDirection } from "./inverse-strip-math";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { inverse } from "./InversesLabs.styles";
import type { InverseStripTable } from "@/data/schema/inverses-lab-strip";
import type { InverseScribe3DCardProps, ScribeState } from "./inverse-scribe3d-card-types";

const DIRECTIONS: StripDirection[] = ["forth", "back"];

const INVERSE_SCRIBE_3D_CARD_SCORE = { className: "text-ink-muted" } as const;

/** Lab 3: send a lontar strip through a table and back on the 3D writing table; a lossy table drops or swaps signs. */
export function InverseScribe3DCard({ configuration, checks, signs, spellings }: InverseScribe3DCardProps) {
  const [state, setState] = useState<ScribeState>({
    tableId: configuration.tables[0]?.id ?? "",
    direction: "forth",
    run: 0,
    picked: null,
  });
  const table = find(configuration.tables, { id: state.tableId }) ?? configuration.tables[0];
  const trip = useMemo(() => stripTrip(table, state.direction), [table, state.direction]);
  const tags = useMemo(
    () => [configuration.rowTags.source, configuration.rowTags.middle, configuration.rowTags.result],
    [configuration.rowTags]
  );
  const isForth = state.direction === "forth";
  const [sourcePool, middlePool] = isForth ? [signs, spellings] : [spellings, signs];
  const lost = firstLost(trip);
  const verdict =
    lost < 0
      ? configuration.allHome
      : fill(configuration.lost, {
          i: lost + 1,
          a: nameOf(sourcePool, trip.source[lost]),
          c: nameOf(sourcePool, trip.result[lost]),
        });
  const tag =
    state.picked === null
      ? null
      : fill(configuration.tripTemplate, {
          a: trip.source[state.picked] ?? "?",
          b: trip.middle[state.picked] ?? "?",
          c: trip.result[state.picked] ?? "?",
        });
  const set = (next: Partial<ScribeState>) => {
    const mergeNextState = (previous: ScribeState) => ({ ...previous, picked: null, ...next });
    return setState(mergeNextState);
  };
  const renderTableButton = ({ id, label }: InverseStripTable) => {
    const chooseTable = () => set({ tableId: id });
    const tableButtonClassName = lab.toggle({ active: id === table.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseTable} className={tableButtonClassName}>
        {label}
      </button>
    );
  };

  const tableButtons = map(configuration.tables, renderTableButton);
  const renderDirectionTab = (direction: StripDirection) => {
    const chooseDirection = () => set({ direction });
    const directionLabel = direction === "forth" ? configuration.forthLabel : configuration.backLabel;
    return (
      <button
        key={direction}
        type={BUTTON_TYPE}
        onClick={chooseDirection}
        className={lab.segmentItem({ active: state.direction === direction })}
      >
        <RichMathText text={directionLabel} />
      </button>
    );
  };
  const directionTabs = map(DIRECTIONS, renderDirectionTab);
  const runAgain = () => set({ run: state.run + 1 });
  const pickSlot = (slot: number) => {
    const selectSlot = (previous: ScribeState) => ({ ...previous, picked: slot });
    return setState(selectSlot);
  };
  const lawTex = isForth ? checks.leftLawTex : checks.rightLawTex;
  const createSourceName = (sourceId: string) => nameOf(sourcePool, sourceId);
  const sourceNames = map(trip.source, createSourceName).join(" · ");
  const createMiddleName = (middleId: string | undefined) => nameOf(middlePool, middleId);
  const middleNames = map(trip.middle, createMiddleName).join(" · ");
  const homeVerdictClassName = inverse.verdict({ ok: lost < 0 });
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <div className={LAB_STACKS.regular}>
        <LabelledRow className={prop.row()} label={configuration.tablesLabel}>
          {tableButtons}
        </LabelledRow>
        <LabelledRow className={prop.row()} label={configuration.directionLabel}>
          <div className={lab.segment()}>{directionTabs}</div>
          <button type={BUTTON_TYPE} onClick={runAgain} className={LAB_BUTTONS.outlined}>
            {configuration.replayLabel}
          </button>
        </LabelledRow>
      </div>
      <RichLine className={prop.note()} text={table.note} />

      <InverseScribe3D
        trip={trip}
        tags={tags}
        run={state.run}
        picked={state.picked}
        hint={configuration.stageHint}
        tag={tag}
        onPick={pickSlot}
      />

      <div className={prop.layout()}>
        <div className={inverse.texBox()}>
          <FormulaBox tex={lawTex} />
          <div {...INVERSE_SCRIBE_3D_CARD_SCORE}>
            {fill(configuration.scoreTemplate, { n: homeCount(trip), total: trip.source.length })}
          </div>
          <div {...INVERSE_SCRIBE_3D_CARD_SCORE}>{sourceNames}</div>
          <div {...INVERSE_SCRIBE_3D_CARD_SCORE}>{middleNames}</div>
        </div>
        <RichLine className={homeVerdictClassName} text={verdict} />
      </div>
    </LabCard>
  );
}
