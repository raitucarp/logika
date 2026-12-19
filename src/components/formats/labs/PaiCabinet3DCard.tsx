"use client";

import React from "react";
import { Boxes, DoorOpen, Eye, EyeOff, Minus, Plus, RotateCcw } from "lucide-react";
import { map, range } from "lodash-es";
import type { PaiCabinetConfig, PaiNames } from "@/data/schema/pairing-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { PaiCabinet3D } from "./PaiCabinet3D";
import { PaiCabinetReadout } from "./PaiCabinetReadout";
import { zigzag } from "./pai-math";
import { usePaiCabinet } from "./use-pai-cabinet";
import { lab } from "./lab.styles";
import { pai } from "./PairingLabs.styles";

/** Lab 3 · the cabinet in 3D: Mei opens drawers by code; in the ℕ³ mode a drawer's inner compartments carry codes g(g(n, m), k). */
export function PaiCabinet3DCard({ config, names }: { readonly config: PaiCabinetConfig; readonly names: PaiNames }) {
  const cab = usePaiCabinet(config);
  const { state, openDrawer } = cab;
  const tag = openDrawer ? `${config.pickedPrefix} ⟨${openDrawer.n}, ${openDrawer.m}⟩ · ${zigzag(openDrawer)}` : null;

  const previousCode = () => cab.setCode(state.code - 1);
  const changeCode = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => cab.setCode(Number(target.value));
  const nextCode = () => cab.setCode(state.code + 1);
  const showAllIcon = state.shouldShowAll ? <EyeOff className="mr-1 inline h-3.5 w-3.5" /> : <Eye className="mr-1 inline h-3.5 w-3.5" />;
  const showAllLabel = state.shouldShowAll ? config.hideAllLabel : config.showAllLabel;
  const tripleLabel = state.isTriple ? config.tripleOffLabel : config.tripleOnLabel;
  const compartmentButtons = map(range(config.compartments), (k) => {
    const chooseCompartment = () => cab.setK(k);
    return (
      <button key={k} type="button" onClick={chooseCompartment} className={lab.memberToggle({ active: state.k === k, fill: "secondary", shape: "letter" })}>{k}</button>
    );
  });
  const compartmentRow = state.isTriple ? (
    <>
      <span className={lab.label()}><RichMathText text={config.compartmentLabel} /></span>
      {compartmentButtons}
    </>
  ) : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{config.codeLabel}</span>
        <div className={pai.sliderRow()}>
          <button type="button" aria-label={config.stepBackLabel} onClick={previousCode} className={lab.toggle({ shape: "circle", outlined: true })}>
            <Minus className="mx-auto h-4 w-4" />
          </button>
          <input type="range" min={0} max={config.maxCode} value={state.code} onChange={changeCode} className={pai.slider()} aria-label={config.codeLabel} />
          <button type="button" aria-label={config.stepForwardLabel} onClick={nextCode} className={lab.toggle({ shape: "circle", outlined: true })}>
            <Plus className="mx-auto h-4 w-4" />
          </button>
        </div>
        <div className={pai.row()}>
          <span className={pai.value()}>{state.code}</span>
          <button type="button" onClick={cab.openCode} className={lab.toggle({ active: true })}>
            <DoorOpen className="mr-1 inline h-3.5 w-3.5" />{config.openLabel}
          </button>
          <button type="button" onClick={cab.toggleAll} className={lab.toggle({ active: state.shouldShowAll, outlined: true })}>
            {showAllIcon}
            {showAllLabel}
          </button>
          <button type="button" onClick={cab.closeAll} className={lab.toggle({ outlined: true })}>
            <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.closeAllLabel}
          </button>
        </div>
        <div className={pai.row()}>
          <button type="button" onClick={cab.toggleTriple} className={lab.toggle({ active: state.isTriple, outlined: true })}>
            <Boxes className="mr-1 inline h-3.5 w-3.5" /><RichMathText text={tripleLabel} />
          </button>
          {compartmentRow}
        </div>
      </div>

      <PaiCabinet3D size={config.size} compartments={config.compartments} view={cab.view} hint={config.stageHint} tag={tag} onPick={cab.pick} />

      <PaiCabinetReadout config={config} names={names} code={state.code} open={openDrawer} isOutside={state.isOutside} isTriple={state.isTriple} k={state.k} compCodes={cab.compCodes} />
    </section>
  );
}
