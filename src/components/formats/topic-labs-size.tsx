"use client";

import { EnumerationLabs } from "./labs/EnumerationLabs";
import { ZigzagLabs } from "./labs/ZigzagLabs";
import { PairingLabs } from "./labs/PairingLabs";
import { PairingAltLabs } from "./labs/PairingAltLabs";
import { DiagonalLabs } from "./labs/DiagonalLabs";
import { ReductionLabs } from "./labs/ReductionLabs";
import { CantorLabs } from "./labs/CantorLabs";
import { EquinumerosityLabs } from "./labs/EquinumerosityLabs";
import { SchroderLabs } from "./labs/SchroderLabs";
import { createChapterLabs } from "./chapter-labs";
import type { Interactive } from "./topic-module-types";

interface EnumerationLabsEntryProps {
  interactive: Interactive;
}

function EnumerationLabsEntry({ interactive }: EnumerationLabsEntryProps) {
  return <EnumerationLabs configuration={interactive.enumeration} challenge={interactive.challenge} />;
}

function ZigzagLabsEntry({ interactive }: EnumerationLabsEntryProps) {
  return <ZigzagLabs configuration={interactive.zigzag} challenge={interactive.challenge} />;
}

function PairingLabsEntry({ interactive }: EnumerationLabsEntryProps) {
  return <PairingLabs configuration={interactive.pairing} challenge={interactive.challenge} />;
}

function PairingAltLabsEntry({ interactive }: EnumerationLabsEntryProps) {
  return <PairingAltLabs configuration={interactive.pairingAlt} challenge={interactive.challenge} />;
}

function DiagonalLabsEntry({ interactive }: EnumerationLabsEntryProps) {
  return <DiagonalLabs configuration={interactive.diagonal} challenge={interactive.challenge} />;
}

function ReductionLabsEntry({ interactive }: EnumerationLabsEntryProps) {
  return <ReductionLabs configuration={interactive.reduction} challenge={interactive.challenge} />;
}

function CantorLabsEntry({ interactive }: EnumerationLabsEntryProps) {
  return <CantorLabs configuration={interactive.cantor} challenge={interactive.challenge} />;
}

function EquinumerosityLabsEntry({ interactive }: EnumerationLabsEntryProps) {
  return <EquinumerosityLabs configuration={interactive.equinumerosity} challenge={interactive.challenge} />;
}

function SchroderLabsEntry({ interactive }: EnumerationLabsEntryProps) {
  return <SchroderLabs configuration={interactive.schroder} challenge={interactive.challenge} />;
}

/** Bespoke labs of each topic in the chapter "Ukuran Himpunan". */
export const SizeChapterLabs = createChapterLabs({
  "himpunan-terbilang": EnumerationLabsEntry,
  "zig-zag-cantor": ZigzagLabsEntry,
  "fungsi-pemasangan": PairingLabsEntry,
  "pemasangan-alternatif": PairingAltLabsEntry,
  "himpunan-tak-terbilang": DiagonalLabsEntry,
  reduksi: ReductionLabsEntry,
  "teorema-cantor": CantorLabsEntry,
  "sama-banyak": EquinumerosityLabsEntry,
  "schroder-bernstein": SchroderLabsEntry,
});
