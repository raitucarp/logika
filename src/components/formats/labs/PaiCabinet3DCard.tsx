"use client";

import React from "react";
import { Boxes, DoorOpen, Eye, EyeOff, Minus, Plus, RotateCcw } from "lucide-react";
import { map, range } from "lodash-es";
import type { PaiCabinetConfig, PaiNames } from "@/data/schema/pairing-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { StepButton } from "./StepButton";
import { PaiCabinet3D } from "./PaiCabinet3D";
import { PaiCabinetReadout } from "./PaiCabinetReadout";
import { zigzag } from "./pai-math";
import { usePaiCabinet } from "./use-pai-cabinet";
import { LAB_BUTTONS, LAB_LOOKS, LAB_STACKS, LAB_TONES, RANGE_TYPE } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { pai } from "./PairingLabs.styles";

const PAI_CABINET3_D_CARD_CODE_SLIDER = { type: RANGE_TYPE, min: 0, className: pai.slider() } as const;

interface CodeControlsProps {
  readonly state: ReturnType<typeof usePaiCabinet>["state"];
  readonly config: PaiCabinetConfig;
  readonly cab: ReturnType<typeof usePaiCabinet>;
  readonly previousCode: () => void;
  readonly changeCode: ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => void;
  readonly nextCode: () => void;
}

/** Choose a code, open its drawer, and add a third number. */
function CodeControls({ state, config, cab, previousCode, changeCode, nextCode }: CodeControlsProps) {
  const showAllIcon = state.shouldShowAll ? <EyeOff className={LAB_LOOKS.leadingIcon} /> : <Eye className={LAB_LOOKS.leadingIcon} />;
  const showAllLabel = state.shouldShowAll ? config.hideAllLabel : config.showAllLabel;
  const tripleLabel = state.isTriple ? config.tripleOffLabel : config.tripleOnLabel;
  const compartmentButtons = map(range(config.compartments), (k) => {
    const chooseCompartment = () => cab.setK(k);
    const compartmentButtonClassName = lab.memberToggle({ active: state.k === k, fill: "secondary", shape: "letter" });
    return (
      <button key={k} type={BUTTON_TYPE} onClick={chooseCompartment} className={compartmentButtonClassName}>
        {k}
      </button>
    );
  });
  const compartmentRow = state.isTriple ? (
    <>
      <span className={lab.label()}>
        <RichMathText text={config.compartmentLabel} />
      </span>
      {compartmentButtons}
    </>
  ) : null;
  const allButtonClassName = lab.toggle({ active: state.shouldShowAll, outlined: true });
  const tripleButtonClassName = lab.toggle({ active: state.isTriple, outlined: true });
  return (
    <LabelledRow className={LAB_STACKS.regular} label={config.codeLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <div className={pai.sliderRow()}>
        <StepButton icon={Minus} label={config.stepBackLabel} onClick={previousCode} />
        <input
          {...PAI_CABINET3_D_CARD_CODE_SLIDER}
          max={config.maxCode}
          value={state.code}
          onChange={changeCode}
          aria-label={config.codeLabel}
        />
        <StepButton icon={Plus} label={config.stepForwardLabel} onClick={nextCode} />
      </div>
      <div className={pai.row()}>
        <span className={pai.value()}>{state.code}</span>
        <LabAction icon={DoorOpen} label={config.openLabel} onClick={cab.openCode} className={LAB_BUTTONS.main} />
        <button type={BUTTON_TYPE} onClick={cab.toggleAll} className={allButtonClassName}>
          {showAllIcon}
          {showAllLabel}
        </button>
        <LabAction icon={RotateCcw} label={config.closeAllLabel} onClick={cab.closeAll} />
      </div>
      <div className={pai.row()}>
        <button type={BUTTON_TYPE} onClick={cab.toggleTriple} className={tripleButtonClassName}>
          <Boxes className={LAB_LOOKS.leadingIcon} />
          <RichMathText text={tripleLabel} />
        </button>
        {compartmentRow}
      </div>
    </LabelledRow>
  );
}

/** Lab 3 · the cabinet in 3D: Mei opens drawers by code; in the ℕ³ mode a drawer's inner compartments carry codes g(g(n, m), k). */
export function PaiCabinet3DCard({ config, names }: { readonly config: PaiCabinetConfig; readonly names: PaiNames }) {
  const cab = usePaiCabinet(config);
  const { state, openDrawer } = cab;
  const tag = openDrawer ? `${config.pickedPrefix} ⟨${openDrawer.n}, ${openDrawer.m}⟩ · ${zigzag(openDrawer)}` : null;

  const previousCode = () => cab.setCode(state.code - 1);
  const changeCode = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => cab.setCode(Number(target.value));
  const nextCode = () => cab.setCode(state.code + 1);

  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <CodeControls state={state} config={config} cab={cab} previousCode={previousCode} changeCode={changeCode} nextCode={nextCode} />

      <PaiCabinet3D
        size={config.size}
        compartments={config.compartments}
        view={cab.view}
        hint={config.stageHint}
        tag={tag}
        onPick={cab.pick}
      />

      <PaiCabinetReadout
        config={config}
        names={names}
        code={state.code}
        open={openDrawer}
        isOutside={state.isOutside}
        isTriple={state.isTriple}
        k={state.k}
        compCodes={cab.compCodes}
      />
    </LabCard>
  );
}
