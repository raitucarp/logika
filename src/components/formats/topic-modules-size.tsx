"use client";

import { EnumerationLabs } from "./labs/EnumerationLabs";
import { EnumerationComposition } from "./remotion/EnumerationComposition";
import { ZigzagLabs } from "./labs/ZigzagLabs";
import { ZigzagComposition } from "./remotion/ZigzagComposition";
import { PairingLabs } from "./labs/PairingLabs";
import { PairingComposition } from "./remotion/PairingComposition";
import { PairingAltLabs } from "./labs/PairingAltLabs";
import { PairingAltComposition } from "./remotion/PairingAltComposition";
import { DiagonalLabs } from "./labs/DiagonalLabs";
import { DiagonalComposition } from "./remotion/DiagonalComposition";
import { ReductionLabs } from "./labs/ReductionLabs";
import { ReductionComposition } from "./remotion/ReductionComposition";
import { CantorLabs } from "./labs/CantorLabs";
import { CantorComposition } from "./remotion/CantorComposition";
import { EquinumerosityLabs } from "./labs/EquinumerosityLabs";
import { EquinumerosityComposition } from "./remotion/EquinumerosityComposition";
import { SchroderLabs } from "./labs/SchroderLabs";
import { SchroderComposition } from "./remotion/SchroderComposition";
import type { Interactive, TopicModule } from "./topic-module-types";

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

/** Bespoke labs and animation of each topic in the chapter "Ukuran Himpunan". */
export const SIZE_TOPIC_MODULES: Record<string, TopicModule> = {
  "himpunan-terbilang": { Labs: EnumerationLabsEntry, Composition: EnumerationComposition },
  "zig-zag-cantor": { Labs: ZigzagLabsEntry, Composition: ZigzagComposition },
  "fungsi-pemasangan": { Labs: PairingLabsEntry, Composition: PairingComposition },
  "pemasangan-alternatif": { Labs: PairingAltLabsEntry, Composition: PairingAltComposition },
  "himpunan-tak-terbilang": { Labs: DiagonalLabsEntry, Composition: DiagonalComposition },
  "reduksi": { Labs: ReductionLabsEntry, Composition: ReductionComposition },
  "teorema-cantor": { Labs: CantorLabsEntry, Composition: CantorComposition },
  "sama-banyak": { Labs: EquinumerosityLabsEntry, Composition: EquinumerosityComposition },
  "schroder-bernstein": { Labs: SchroderLabsEntry, Composition: SchroderComposition },
};
