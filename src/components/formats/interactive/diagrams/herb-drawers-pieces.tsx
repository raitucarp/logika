import { map, range } from "lodash-es";
import { INK, NO_OUTLINE } from "./inks";

const LEDGER_AND_ABACUS = {
  line: { stroke: INK.soft, strokeWidth: "0.5", opacity: 0.6 },
  rod: { stroke: INK.soft, strokeWidth: "0.5" },
  bead: { r: 1.5, fill: INK.gold, stroke: NO_OUTLINE },
  book: { d: "M82 22 L98 19 L114 22 V46 L98 43 L82 46 Z M98 19 V43", stroke: INK.soft, strokeWidth: "1.2" },
  abacusFrame: { x: 82, y: 54, width: 32, height: 20, rx: 1.5, stroke: INK.soft, strokeWidth: "1.2" },
  abacusBar: { d: "M82 60 H114", stroke: INK.soft, strokeWidth: "0.8" },
} as const;

const renderLedgerLine = (index: number) => {
  const linePath = `M85 ${26 + index * 4.5} H95 M101 ${26 + index * 4.5} H111`;
  return <path key={index} d={linePath} {...LEDGER_AND_ABACUS.line} />;
};

const renderAbacusRod = (index: number) => {
  const rodKey = `r${index}`;
  const rodPath = `M${86 + index * 6} 56 V72`;
  return <path key={rodKey} d={rodPath} {...LEDGER_AND_ABACUS.rod} />;
};

const renderAbacusBead = (index: number) => {
  const beadY = index % 2 ? 58 : 66;
  const beadKey = `b${index}`;
  const beadCenterX = 86 + index * 6;
  return <circle key={beadKey} cx={beadCenterX} cy={beadY} {...LEDGER_AND_ABACUS.bead} />;
};

/** The ledger and the abacus on the counter, right of the cabinet. */
export function LedgerAndAbacus() {
  const ledgerLines = map(range(4), renderLedgerLine);
  const abacusRods = map(range(5), renderAbacusRod);
  const abacusBeads = map(range(5), renderAbacusBead);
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
