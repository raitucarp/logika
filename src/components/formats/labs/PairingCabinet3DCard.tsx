"use client";

import React from "react";
import type { PairingCabinetConfiguration, PairingNames } from "@/data/schema/pairing-lab";
import { PairingCabinet3D } from "./PairingCabinet3D";
import { PairingCabinetReadout } from "./PairingCabinetReadout";
import { zigzag } from "./pairing-math";
import { usePairingCabinet } from "./use-pairing-cabinet";
import { LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { CodeControls } from "./pairing-cabinet3d-card-parts";

interface PairingCabinet3DCardProps {
  readonly configuration: PairingCabinetConfiguration;
  readonly names: PairingNames;
}

/** Lab 3 · the cabinet in 3D: Mei opens drawers by code; in the ℕ³ mode a drawer's inner compartments carry codes g(g(n, m), k). */
export function PairingCabinet3DCard({ configuration, names }: PairingCabinet3DCardProps) {
  const cab = usePairingCabinet(configuration);
  const { state, openDrawer } = cab;
  const tag = openDrawer
    ? `${configuration.pickedPrefix} ⟨${openDrawer.first}, ${openDrawer.second}⟩ · ${zigzag(openDrawer)}`
    : null;

  const previousCode = () => cab.setCode(state.code - 1);
  const changeCode = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) =>
    cab.setCode(Number(target.value));
  const nextCode = () => cab.setCode(state.code + 1);

  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <CodeControls
        state={state}
        configuration={configuration}
        cab={cab}
        previousCode={previousCode}
        changeCode={changeCode}
        nextCode={nextCode}
      />

      <PairingCabinet3D
        size={configuration.size}
        compartments={configuration.compartments}
        view={cab.view}
        hint={configuration.stageHint}
        tag={tag}
        onPick={cab.pick}
      />

      <PairingCabinetReadout
        configuration={configuration}
        names={names}
        code={state.code}
        open={openDrawer}
        isOutside={state.isOutside}
        isTriple={state.isTriple}
        compartment={state.compartment}
        compartmentCodes={cab.componentCodes}
      />
    </LabCard>
  );
}
