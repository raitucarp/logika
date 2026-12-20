"use client";

import React from "react";
import { map } from "lodash-es";
import { P, match } from "ts-pattern";
import type { PaiCabinetConfig, PaiDrawer, PaiNames } from "@/data/schema/pairing-lab";
import { RichMathText } from "@/components/RichMathText";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { decode, decodeSteps, herbOf, zigzag } from "./pai-math";
import { pai } from "./PairingLabs.styles";

interface PaiCabinetReadoutProps {
  readonly config: PaiCabinetConfig;
  readonly names: PaiNames;
  readonly code: number;
  readonly open: PaiDrawer | null;
  readonly isOutside: boolean;
  readonly isTriple: boolean;
  readonly k: number;
  readonly compCodes: number[];
}

const PAI_CABINET_READOUT = {
  triangleStep: { className: pai.step({ tone: "triangle" }) },
  tripleLine: { className: "mt-2" },
  tripleCodes: { className: "mt-1 text-ink-soft" },
} as const;

type TriplePanelProps = Pick<PaiCabinetReadoutProps, "config" | "names" | "k" | "compCodes"> & { readonly open: PaiDrawer };

/** In the ℕ³ mode: the open drawer's code paired once more with the compartment, and the codes of its other compartments. */
function TriplePanel({ config, names, open, k, compCodes }: TriplePanelProps) {
  const { n, m } = open;
  const pair = fill(names.pairTemplate, { n, m });
  const tripleText = fill(config.tripleLine, { n, m, k, p: zigzag(open), code: compCodes[k] ?? 0, pair, herb: herbOf(names, open) });
  const codeList = map(compCodes, (c, i) => `${i} ↦ ${c}`).join(", ");
  const tripleCodesText = fill(config.tripleList, { list: codeList });
  return (
    <div {...PAI_CABINET_READOUT.triangleStep}>
      <FormulaBox className={pai.texBox()} tex={config.tripleTex} />
      <RichLine className={PAI_CABINET_READOUT.tripleLine.className} text={tripleText} />
      <RichLine className={PAI_CABINET_READOUT.tripleCodes.className} text={tripleCodesText} />
    </div>
  );
}

/** What Mei reads in the ledger: the code taken apart into aisle, row and column, and in the ℕ³ mode the compartment codes. */
export function PaiCabinetReadout({ config, names, code, open, isOutside, isTriple, k, compCodes }: PaiCabinetReadoutProps) {
  const pairOf = ({ n, m }: PaiDrawer) => fill(names.pairTemplate, { n, m });
  const main = match({ isOutside, open })
    .with({ isOutside: true }, () => ({
      tone: "warn" as const,
      text: fill(config.outsideLine, { code, pair: pairOf(decode(code)), size: config.size }),
    }))
    .with({ open: P.nonNullable }, ({ open: drawer }) => ({
      tone: "result" as const,
      text: fill(config.openLine, {
        ...decodeSteps(zigzag(drawer)),
        code: zigzag(drawer),
        pair: pairOf(drawer),
        herb: herbOf(names, drawer),
      }),
    }))
    .otherwise(() => ({ tone: "aisle" as const, text: config.emptyLine }));
  const triplePanel = isTriple && open ? <TriplePanel config={config} names={names} open={open} k={k} compCodes={compCodes} /> : null;
  return (
    <div className={pai.steps()}>
      <div className={pai.step({ tone: main.tone })}>
        <RichMathText text={main.text} />
      </div>
      {triplePanel}
    </div>
  );
}
