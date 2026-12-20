"use client";

import React, { useMemo, useState } from "react";
import { map, range, take } from "lodash-es";
import { match, P } from "ts-pattern";
import type {
  FunctionKindMember,
  FunctionKindRowConfiguration,
  FunctionKindVerdictCopy,
} from "@/data/schema/function-kinds-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { FunctionKindSamanRow3D } from "./FunctionKindSamanRow3D";
import { FunctionKindLampPanel } from "./FunctionKindLampPanel";
import { classify, fill, nameOf, nextSeat, roundRobin, setTex, type Assignment } from "./function-kind-kind-math";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { functionKind } from "./FunctionKindsLabs.styles";

interface FunctionKindRowCardProps {
  readonly configuration: FunctionKindRowConfiguration;
  readonly dancers: FunctionKindMember[];
  readonly rugs: FunctionKindMember[];
  readonly verdictCopy: FunctionKindVerdictCopy;
  readonly sets: { domain: string; codomain: string };
}

interface RowState {
  readonly dancerCount: number;
  readonly rugCount: number;
  readonly assignment: Assignment;
  readonly moved: string | null;
}

const ids = (members: FunctionKindMember[]) => map(members, "id");
const fresh = (
  first: number,
  second: number,
  dancers: FunctionKindMember[],
  wovenMaterials: FunctionKindMember[]
): RowState => ({
  dancerCount: first,
  rugCount: second,
  assignment: roundRobin(ids(take(dancers, first)), ids(take(wovenMaterials, second))),
  moved: null,
});

const FUNCTION_KIND_ROW_CARD_SIZE_ROW = { className: prop.row({ tight: true }) } as const;

type PickHandler = (pickedSize: number) => void;

/** Lab 3: choose |A| and |B|, watch the dancers walk to their mats in 3D, and try to beat the counting. */
export function FunctionKindRowCard({ configuration, dancers, rugs, verdictCopy, sets }: FunctionKindRowCardProps) {
  const createInitialState = () => fresh(configuration.startDancers, configuration.startRugs, dancers, rugs);
  const [state, setState] = useState<RowState>(createInitialState);
  const shownDancers = useMemo(() => take(dancers, state.dancerCount), [dancers, state.dancerCount]);
  const shownWovenMaterials = useMemo(() => take(rugs, state.rugCount), [rugs, state.rugCount]);
  const verdict = useMemo(
    () => classify(ids(shownDancers), ids(shownWovenMaterials), state.assignment),
    [shownDancers, shownWovenMaterials, state.assignment]
  );
  const view = useMemo(() => ({ assignment: state.assignment, verdict }), [state.assignment, verdict]);
  const sizes = range(configuration.minSize, configuration.maxSize + 1);
  const slots = { a: state.dancerCount, b: state.rugCount };
  const whenZero = () => fill(configuration.equalNote, slots);
  const whenMoreDancers = () => fill(configuration.moreNote, slots);
  const otherwiseCompare = () => fill(configuration.fewerNote, slots);
  const compare = match(state.dancerCount - state.rugCount)
    .with(0, whenZero)
    .with(P.number.positive(), whenMoreDancers)
    .otherwise(otherwiseCompare);
  const tag = state.moved
    ? fill(configuration.movedTemplate, {
        name: nameOf(dancers, state.moved),
        mat: nameOf(rugs, state.assignment[state.moved]),
      })
    : null;

  const move = (id: string) => {
    const updateAssignmentAndMoved = (previous: RowState) => ({
      ...previous,
      assignment: nextSeat(ids(take(rugs, previous.rugCount)), previous.assignment, id),
      moved: id,
    });
    return setState(updateAssignmentAndMoved);
  };
  const sizeRow = (label: string, value: number, onPick: PickHandler) => {
    const renderSizeButton = (siz: number) => {
      const pickSize = () => onPick(siz);
      const sizeButtonClassName = lab.toggle({ active: siz === value, shape: "circle" });
      return (
        <button key={siz} type={BUTTON_TYPE} onClick={pickSize} className={sizeButtonClassName}>
          {siz}
        </button>
      );
    };
    const sizeButtons = map(sizes, renderSizeButton);
    return (
      <LabelledRow className={FUNCTION_KIND_ROW_CARD_SIZE_ROW.className} label={label}>
        {sizeButtons}
      </LabelledRow>
    );
  };

  const restartRows = () => setState(fresh(state.dancerCount, state.rugCount, dancers, rugs));
  const writeDancerValue = ({ id }: FunctionKindMember) => `f(${id}) = ${state.assignment[id]}`;
  const valuesTex = map(shownDancers, writeDancerValue).join(",\\; ");
  const setsTex = `${sets.domain} = ${setTex(ids(shownDancers))},\\quad ${sets.codomain} = ${setTex(ids(shownWovenMaterials))}`;
  const chooseDancerCount = (dancerCount: number) => setState(fresh(dancerCount, state.rugCount, dancers, rugs));
  const chooseRugCount = (rugCount: number) => setState(fresh(state.dancerCount, rugCount, dancers, rugs));
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <div className={LAB_STACKS.regular}>
        {sizeRow(configuration.dancersLabel, state.dancerCount, chooseDancerCount)}
        {sizeRow(configuration.rugsLabel, state.rugCount, chooseRugCount)}
        <button type={BUTTON_TYPE} onClick={restartRows} className={LAB_BUTTONS.outlined}>
          {configuration.resetLabel}
        </button>
      </div>

      <FunctionKindSamanRow3D
        dancers={shownDancers}
        rugs={shownWovenMaterials}
        view={view}
        hint={configuration.stageHint}
        tag={tag}
        onPick={move}
      />

      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <RichLine className={prop.note()} text={compare} />
          <div className={functionKind.texBox()}>
            <FormulaBox tex={setsTex} />
            <FormulaBox tex={valuesTex} />
          </div>
        </div>
        <FunctionKindLampPanel verdict={verdict} copy={verdictCopy} dancers={dancers} rugs={rugs} />
      </div>
    </LabCard>
  );
}
