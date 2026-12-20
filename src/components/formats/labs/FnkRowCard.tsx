"use client";

import React, { useMemo, useState } from "react";
import { map, range, take } from "lodash-es";
import { match, P } from "ts-pattern";
import type { FnkMember, FnkRowConfig, FnkVerdictCopy } from "@/data/schema/function-kinds-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { FnkSamanRow3D } from "./FnkSamanRow3D";
import { FnkLampPanel } from "./FnkLampPanel";
import { classify, fill, nameOf, nextMat, roundRobin, setTex, type Assignment } from "./fnk-kind-math";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { fnk } from "./FunctionKindsLabs.styles";

interface FnkRowCardProps {
  readonly config: FnkRowConfig;
  readonly dancers: FnkMember[];
  readonly mats: FnkMember[];
  readonly verdictCopy: FnkVerdictCopy;
  readonly sets: { domain: string; codomain: string };
}

interface RowState {
  readonly a: number;
  readonly b: number;
  readonly f: Assignment;
  readonly moved: string | null;
}

const ids = (members: FnkMember[]) => map(members, "id");
const fresh = (a: number, b: number, dancers: FnkMember[], mats: FnkMember[]): RowState => ({
  a,
  b,
  f: roundRobin(ids(take(dancers, a)), ids(take(mats, b))),
  moved: null,
});

const FNK_ROW_CARD_SIZE_ROW = { className: prop.row({ tight: true }) } as const;

/** Lab 3: choose |A| and |B|, watch the dancers walk to their mats in 3D, and try to beat the counting. */
export function FnkRowCard({ config, dancers, mats, verdictCopy, sets }: FnkRowCardProps) {
  const [state, setState] = useState<RowState>(() => fresh(config.startDancers, config.startMats, dancers, mats));
  const shownDancers = useMemo(() => take(dancers, state.a), [dancers, state.a]);
  const shownMats = useMemo(() => take(mats, state.b), [mats, state.b]);
  const verdict = useMemo(() => classify(ids(shownDancers), ids(shownMats), state.f), [shownDancers, shownMats, state.f]);
  const view = useMemo(() => ({ f: state.f, verdict }), [state.f, verdict]);
  const sizes = range(config.minSize, config.maxSize + 1);
  const slots = { a: state.a, b: state.b };
  const compare = match(state.a - state.b)
    .with(0, () => fill(config.equalNote, slots))
    .with(P.number.positive(), () => fill(config.moreNote, slots))
    .otherwise(() => fill(config.fewerNote, slots));
  const tag = state.moved
    ? fill(config.movedTemplate, { name: nameOf(dancers, state.moved), mat: nameOf(mats, state.f[state.moved]) })
    : null;

  const move = (id: string) => setState((s) => ({ ...s, f: nextMat(ids(take(mats, s.b)), s.f, id), moved: id }));
  const sizeRow = (label: string, value: number, onPick: (n: number) => void) => {
    const sizeButtons = map(sizes, (n) => {
      const pickSize = () => onPick(n);
      const sizeButtonClassName = lab.toggle({ active: n === value, shape: "circle" });
      return (
        <button key={n} type={BUTTON_TYPE} onClick={pickSize} className={sizeButtonClassName}>
          {n}
        </button>
      );
    });
    return (
      <LabelledRow className={FNK_ROW_CARD_SIZE_ROW.className} label={label}>
        {sizeButtons}
      </LabelledRow>
    );
  };

  const restartRows = () => setState(fresh(state.a, state.b, dancers, mats));
  const valuesTex = map(shownDancers, ({ id }) => `f(${id}) = ${state.f[id]}`).join(",\\; ");
  const setsTex = `${sets.domain} = ${setTex(ids(shownDancers))},\\quad ${sets.codomain} = ${setTex(ids(shownMats))}`;
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <div className={LAB_STACKS.regular}>
        {sizeRow(config.dancersLabel, state.a, (n) => setState(fresh(n, state.b, dancers, mats)))}
        {sizeRow(config.matsLabel, state.b, (n) => setState(fresh(state.a, n, dancers, mats)))}
        <button type={BUTTON_TYPE} onClick={restartRows} className={LAB_BUTTONS.outlined}>
          {config.resetLabel}
        </button>
      </div>

      <FnkSamanRow3D dancers={shownDancers} mats={shownMats} view={view} hint={config.stageHint} tag={tag} onPick={move} />

      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <RichLine className={prop.note()} text={compare} />
          <div className={fnk.texBox()}>
            <FormulaBox tex={setsTex} />
            <FormulaBox tex={valuesTex} />
          </div>
        </div>
        <FnkLampPanel verdict={verdict} copy={verdictCopy} dancers={dancers} mats={mats} />
      </div>
    </LabCard>
  );
}
