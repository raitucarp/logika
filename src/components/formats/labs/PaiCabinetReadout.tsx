"use client";

import React from "react";
import { map } from "lodash-es";
import { P, match } from "ts-pattern";
import type { PaiCabinetConfig, PaiDrawer, PaiNames } from "@/data/schema/pairing-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { decode, decodeSteps, herbOf, zigzag } from "./pai-math";
import { pai } from "./PairingLabs.styles";

interface PaiCabinetReadoutProps {
  config: PaiCabinetConfig;
  names: PaiNames;
  code: number;
  open: PaiDrawer | null;
  outside: boolean;
  triple: boolean;
  k: number;
  compCodes: number[];
}

/** What Mei reads in the ledger: the code taken apart into aisle, row and column, and in the ℕ³ mode the compartment codes. */
export function PaiCabinetReadout({ config, names, code, open, outside, triple, k, compCodes }: PaiCabinetReadoutProps) {
  const pairOf = (p: PaiDrawer) => fill(names.pairTemplate, { n: p.n, m: p.m });
  const main = match({ outside, open })
    .with({ outside: true }, () => ({ tone: "warn" as const, text: fill(config.outsideLine, { code, pair: pairOf(decode(code)), size: config.size }) }))
    .with({ open: P.nonNullable }, ({ open: drawer }) => ({
      tone: "result" as const,
      text: fill(config.openLine, { ...decodeSteps(zigzag(drawer)), code: zigzag(drawer), pair: pairOf(drawer), herb: herbOf(names, drawer) }),
    }))
    .otherwise(() => ({ tone: "aisle" as const, text: config.emptyLine }));
  const p = open === null ? null : zigzag(open);

  return (
    <div className={pai.steps()}>
      <div className={pai.step({ tone: main.tone })}><RichMathText text={main.text} /></div>
      {triple && open && p !== null && (
        <div className={pai.step({ tone: "triangle" })}>
          <div className={pai.texBox()}><MathTex tex={config.tripleTex} /></div>
          <p className="mt-2">
            <RichMathText text={fill(config.tripleLine, { n: open.n, m: open.m, k, p, code: compCodes[k] ?? 0, pair: pairOf(open), herb: herbOf(names, open) })} />
          </p>
          <p className="mt-1 text-ink-soft">
            <RichMathText text={fill(config.tripleList, { list: map(compCodes, (c, i) => `${i} ↦ ${c}`).join(", ") })} />
          </p>
        </div>
      )}
    </div>
  );
}
