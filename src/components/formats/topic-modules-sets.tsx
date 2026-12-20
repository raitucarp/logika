"use client";

import React from "react";
import { ExtensionalityLabs } from "./labs/ExtensionalityLabs";
import { SubsetsLabs } from "./labs/SubsetsLabs";
import { ImportantSetsLabs } from "./labs/ImportantSetsLabs";
import { UnionsIntersectionsLabs } from "./labs/UnionsIntersectionsLabs";
import { PairsLabs } from "./labs/PairsLabs";
import { RussellLabs } from "./labs/RussellLabs";
import { ExtensionalityComposition } from "./remotion/ExtensionalityComposition";
import { SubsetsComposition } from "./remotion/SubsetsComposition";
import { ImportantSetsComposition } from "./remotion/ImportantSetsComposition";
import { UnionsIntersectionsComposition } from "./remotion/UnionsIntersectionsComposition";
import { PairsComposition } from "./remotion/PairsComposition";
import { RussellComposition } from "./remotion/RussellComposition";
import type { Interactive, TopicModule } from "./topic-module-types";

interface ExtensionalityLabsEntryProps {
  interactive: Interactive;
}

function ExtensionalityLabsEntry({ interactive }: ExtensionalityLabsEntryProps) {
  return <ExtensionalityLabs configuration={interactive.extensionality} challenge={interactive.challenge} />;
}

function SubsetsLabsEntry({ interactive }: ExtensionalityLabsEntryProps) {
  return <SubsetsLabs configuration={interactive.subsets} challenge={interactive.challenge} />;
}

function ImportantSetsLabsEntry({ interactive }: ExtensionalityLabsEntryProps) {
  return <ImportantSetsLabs configuration={interactive.importantSets} challenge={interactive.challenge} />;
}

function UnionsLabsEntry({ interactive }: ExtensionalityLabsEntryProps) {
  return <UnionsIntersectionsLabs configuration={interactive.unions} challenge={interactive.challenge} />;
}

function PairsLabsEntry({ interactive }: ExtensionalityLabsEntryProps) {
  return <PairsLabs configuration={interactive.pairs} challenge={interactive.challenge} />;
}

function RussellLabsEntry({ interactive }: ExtensionalityLabsEntryProps) {
  return <RussellLabs configuration={interactive.russell} challenge={interactive.challenge} />;
}

/** Bespoke labs and animation of each topic in the chapter "Himpunan". */
export const SET_TOPIC_MODULES: Record<string, TopicModule> = {
  ekstensionalitas: { Labs: ExtensionalityLabsEntry, Composition: ExtensionalityComposition },
  "himpunan-bagian": { Labs: SubsetsLabsEntry, Composition: SubsetsComposition },
  "himpunan-penting": { Labs: ImportantSetsLabsEntry, Composition: ImportantSetsComposition },
  "gabungan-dan-irisan": { Labs: UnionsLabsEntry, Composition: UnionsIntersectionsComposition },
  "pasangan-dan-produk": { Labs: PairsLabsEntry, Composition: PairsComposition },
  "paradoks-russell": { Labs: RussellLabsEntry, Composition: RussellComposition },
};
