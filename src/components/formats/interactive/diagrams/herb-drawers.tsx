import React from "react";
import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import { tripleCode, zigzag } from "@/components/formats/labs/pai-math";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE } from "./inks";
import { WOOD, PICK, COMPARTMENTS, cx, cy, Num, Carcass, Drawers, Thread } from "./herb-drawers-parts";

const LEDGER_AND_ABACUS = {
  line: { stroke: INK.soft, strokeWidth: "0.5", opacity: 0.6 },
  rod: { stroke: INK.soft, strokeWidth: "0.5" },
  bead: { r: 1.5, fill: INK.gold, stroke: NO_OUTLINE },
  book: { d: "M82 22 L98 19 L114 22 V46 L98 43 L82 46 Z M98 19 V43", stroke: INK.soft, strokeWidth: "1.2" },
  abacusFrame: { x: 82, y: 54, width: 32, height: 20, rx: 1.5, stroke: INK.soft, strokeWidth: "1.2" },
  abacusBar: { d: "M82 60 H114", stroke: INK.soft, strokeWidth: "0.8" },
} as const;

/** The ledger and the abacus on the counter, right of the cabinet. */
function LedgerAndAbacus() {
  const ledgerLines = map(range(4), (i) => {
    const linePath = `M85 ${26 + i * 4.5} H95 M101 ${26 + i * 4.5} H111`;
    return <path key={i} d={linePath} {...LEDGER_AND_ABACUS.line} />;
  });
  const abacusRods = map(range(5), (i) => {
    const rodKey = `r${i}`;
    const rodPath = `M${86 + i * 6} 56 V72`;
    return <path key={rodKey} d={rodPath} {...LEDGER_AND_ABACUS.rod} />;
  });
  const abacusBeads = map(range(5), (i) => {
    const beadY = i % 2 ? 58 : 66;
    const beadKey = `b${i}`;
    const beadCx = 86 + i * 6;
    return <circle key={beadKey} cx={beadCx} cy={beadY} {...LEDGER_AND_ABACUS.bead} />;
  });
  return (
    <>
      <path {...LEDGER_AND_ABACUS.book} />
      {ledgerLines}
      <rect {...LEDGER_AND_ABACUS.abacusFrame} />
      {abacusRods}
      <path {...LEDGER_AND_ABACUS.abacusBar} />
      {abacusBeads}
    </>
  );
}

const COMPARTMENT_DRAWER = {
  divider: { stroke: INK.soft, strokeWidth: "0.9" },
  compartmentCode: { y: 45, color: INK.secondary, size: 4.2 },
  compartmentIndex: { y: 58, size: 3.6 },
  tray: { x: 80, y: 34, width: 36, height: 18, rx: 1.5, fill: WOOD, stroke: INK.soft, strokeWidth: "1.4" },
  pullCord: { d: `M${cx(PICK.m) + 5} ${cy(PICK.n)} Q76 22 80 34`, stroke: INK.gold, strokeWidth: "1", strokeDasharray: "2 1.5" },
} as const;

/** Drawer ⟨1, 2⟩ pulled onto the counter with its four compartments, each carrying g(g(1, 2), k). */
function CompartmentDrawer() {
  const dividers = map(range(1, COMPARTMENTS), (k) => {
    const dividerPath = `M${80 + k * 9} 34 V52`;
    return <path key={k} d={dividerPath} {...COMPARTMENT_DRAWER.divider} />;
  });
  const codeLabels = map(range(COMPARTMENTS), (k) => {
    const compartmentCodeKey = `c${k}`;
    const compartmentCodeX = 84.5 + k * 9;
    return <Num key={compartmentCodeKey} x={compartmentCodeX} {...COMPARTMENT_DRAWER.compartmentCode} v={tripleCode(PICK, k)} />;
  });
  const indexLabels = map(range(COMPARTMENTS), (k) => {
    const compartmentIndexKey = `k${k}`;
    const compartmentIndex = { x: 84.5 + k * 9, v: `k=${k}` };
    return <Num key={compartmentIndexKey} {...compartmentIndex} {...COMPARTMENT_DRAWER.compartmentIndex} />;
  });
  return (
    <>
      <rect {...COMPARTMENT_DRAWER.tray} />
      {dividers}
      {codeLabels}
      {indexLabels}
      <path {...COMPARTMENT_DRAWER.pullCord} />
    </>
  );
}

const pickTone = (n: number, m: number) => (n === PICK.n && m === PICK.m ? INK.gold : null);

const topRowTone = (n: number) => (n === 0 ? INK.gold : null);

const codeLabel = (n: number, m: number) => zigzag({ n, m });

const topRowLabel = (n: number, m: number) => (n === 0 ? zigzag({ n, m }) : null);

/** Only the codes the red thread runs through, 0 … 14. */
const threadedLabel = (n: number, m: number) => (zigzag({ n, m }) < 15 ? zigzag({ n, m }) : null);

export function HerbDrawersDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Carcass />)
    .with(2, () => (
      <>
        <Carcass />
        <Drawers />
      </>
    ))
    .with(3, () => (
      <>
        <Carcass />
        <Drawers label={topRowLabel} tone={topRowTone} />
      </>
    ))
    .with(4, () => (
      <>
        <Carcass />
        <Drawers label={threadedLabel} />
        <Thread />
      </>
    ))
    .with(5, () => (
      <>
        <Carcass />
        <Drawers label={codeLabel} tone={pickTone} />
        <LedgerAndAbacus />
      </>
    ))
    .otherwise(() => (
      <>
        <Carcass />
        <Drawers label={codeLabel} tone={pickTone} />
        <CompartmentDrawer />
      </>
    ));
}
