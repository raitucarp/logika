"use client";

import React from "react";
import { map } from "lodash-es";
import { P, match } from "ts-pattern";
import type { PairingCabinetConfiguration, PairingDrawer, PairingNames } from "@/data/schema/pairing-lab";
import { RichMathText } from "@/components/RichMathText";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { decode, decodeSteps, herbOf, zigzag } from "./pairing-math";
import { pairing } from "./PairingLabs.styles";

interface WhenWithOpenInput {
  open: PairingDrawer;
}

interface PairingCabinetReadoutProps {
  readonly configuration: PairingCabinetConfiguration;
  readonly names: PairingNames;
  readonly code: number;
  readonly open: PairingDrawer | null;
  readonly isOutside: boolean;
  readonly isTriple: boolean;
  readonly compartment: number;
  readonly compartmentCodes: number[];
}

const PAIRING_CABINET_READOUT = {
  triangleStep: { className: pairing.step({ tone: "triangle" }) },
  tripleLine: { className: "mt-2" },
  tripleCodes: { className: "mt-1 text-ink-soft" },
} as const;

type TriplePanelProps = Pick<
  PairingCabinetReadoutProps,
  "configuration" | "names" | "compartment" | "compartmentCodes"
> & { readonly open: PairingDrawer };

const writeCompartmentCode = (componentCode: number, index: number) => `${index} ↦ ${componentCode}`;

/** In the ℕ³ mode: the open drawer's code paired once more with the compartment, and the codes of its other compartments. */
function TriplePanel({ configuration, names, open, compartment, compartmentCodes }: TriplePanelProps) {
  const { first, second } = open;
  const pair = fill(names.pairTemplate, { n: first, m: second });
  const tripleText = fill(configuration.tripleLine, {
    n: first,
    m: second,
    k: compartment,
    p: zigzag(open),
    code: compartmentCodes[compartment] ?? 0,
    pair,
    herb: herbOf(names, open),
  });
  const codeList = map(compartmentCodes, writeCompartmentCode).join(", ");
  const tripleCodesText = fill(configuration.tripleList, { list: codeList });
  return (
    <div {...PAIRING_CABINET_READOUT.triangleStep}>
      <FormulaBox className={pairing.texBox()} tex={configuration.tripleTex} />
      <RichLine className={PAIRING_CABINET_READOUT.tripleLine.className} text={tripleText} />
      <RichLine className={PAIRING_CABINET_READOUT.tripleCodes.className} text={tripleCodesText} />
    </div>
  );
}

/** What Mei reads in the ledger: the code taken apart into aisle, row and column, and in the ℕ³ mode the compartment codes. */
const stepSlots = ({ aisle, triangleNumber, next, first, second }: ReturnType<typeof decodeSteps>) => ({
  s: aisle,
  t: triangleNumber,
  next,
  n: first,
  m: second,
});

export function PairingCabinetReadout({
  configuration,
  names,
  code,
  open,
  isOutside,
  isTriple,
  compartment,
  compartmentCodes,
}: PairingCabinetReadoutProps) {
  const pairOf = ({ first, second }: PairingDrawer) => fill(names.pairTemplate, { n: first, m: second });
  const whenOutside = () => ({
    tone: "warn" as const,
    text: fill(configuration.outsideLine, { code, pair: pairOf(decode(code)), size: configuration.size }),
  });
  const whenWithOpen = ({ open: drawer }: WhenWithOpenInput) => ({
    tone: "result" as const,
    text: fill(configuration.openLine, {
      ...stepSlots(decodeSteps(zigzag(drawer))),
      code: zigzag(drawer),
      pair: pairOf(drawer),
      herb: herbOf(names, drawer),
    }),
  });
  const otherwiseMain = () => ({ tone: "aisle" as const, text: configuration.emptyLine });
  const main = match({ isOutside, open })
    .with({ isOutside: true }, whenOutside)
    .with({ open: P.nonNullable }, whenWithOpen)
    .otherwise(otherwiseMain);
  const triplePanel =
    isTriple && open ? (
      <TriplePanel
        configuration={configuration}
        names={names}
        open={open}
        compartment={compartment}
        compartmentCodes={compartmentCodes}
      />
    ) : null;
  return (
    <div className={pairing.steps()}>
      <div className={pairing.step({ tone: main.tone })}>
        <RichMathText text={main.text} />
      </div>
      {triplePanel}
    </div>
  );
}
