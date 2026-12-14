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

function EnumerationLabsEntry({ interactive }: { interactive: Interactive }) {
  return <EnumerationLabs config={interactive.enumeration} challenge={interactive.challenge} />;
}

function ZigzagLabsEntry({ interactive }: { interactive: Interactive }) {
  return <ZigzagLabs config={interactive.zigzag} challenge={interactive.challenge} />;
}

function PairingLabsEntry({ interactive }: { interactive: Interactive }) {
  return <PairingLabs config={interactive.pairing} challenge={interactive.challenge} />;
}

function PairingAltLabsEntry({ interactive }: { interactive: Interactive }) {
  return <PairingAltLabs config={interactive.pairingAlt} challenge={interactive.challenge} />;
}

function DiagonalLabsEntry({ interactive }: { interactive: Interactive }) {
  return <DiagonalLabs config={interactive.diagonal} challenge={interactive.challenge} />;
}

function ReductionLabsEntry({ interactive }: { interactive: Interactive }) {
  return <ReductionLabs config={interactive.reduction} challenge={interactive.challenge} />;
}

function CantorLabsEntry({ interactive }: { interactive: Interactive }) {
  return <CantorLabs config={interactive.cantor} challenge={interactive.challenge} />;
}

function EquinumerosityLabsEntry({ interactive }: { interactive: Interactive }) {
  return <EquinumerosityLabs config={interactive.equinumerosity} challenge={interactive.challenge} />;
}

function SchroderLabsEntry({ interactive }: { interactive: Interactive }) {
  return <SchroderLabs config={interactive.schroder} challenge={interactive.challenge} />;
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
