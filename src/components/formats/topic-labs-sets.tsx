"use client";

import React from "react";
import { ExtensionalityLabs } from "./labs/ExtensionalityLabs";
import { SubsetsLabs } from "./labs/SubsetsLabs";
import { ImportantSetsLabs } from "./labs/ImportantSetsLabs";
import { UnionsIntersectionsLabs } from "./labs/UnionsIntersectionsLabs";
import { PairsLabs } from "./labs/PairsLabs";
import { RussellLabs } from "./labs/RussellLabs";
import { createChapterLabs } from "./chapter-labs";
import type { Interactive } from "./topic-module-types";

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

/** Bespoke labs of each topic in the chapter "Himpunan". */
export const SetChapterLabs = createChapterLabs({
  ekstensionalitas: ExtensionalityLabsEntry,
  "himpunan-bagian": SubsetsLabsEntry,
  "himpunan-penting": ImportantSetsLabsEntry,
  "gabungan-dan-irisan": UnionsLabsEntry,
  "pasangan-dan-produk": PairsLabsEntry,
  "paradoks-russell": RussellLabsEntry,
});
