"use client";

import React from "react";
import { FunctionBasicsLabs } from "./labs/FunctionBasicsLabs";
import { FunctionKindsLabs } from "./labs/FunctionKindsLabs";
import { FunctionGraphsLabs } from "./labs/FunctionGraphsLabs";
import { InversesLabs } from "./labs/InversesLabs";
import { ChainLabs } from "./labs/ChainLabs";
import { PartialLabs } from "./labs/PartialLabs";
import { createChapterLabs } from "./chapter-labs";
import type { Interactive } from "./topic-module-types";

interface FunctionBasicsLabsEntryProps {
  interactive: Interactive;
}

function FunctionBasicsLabsEntry({ interactive }: FunctionBasicsLabsEntryProps) {
  return <FunctionBasicsLabs configuration={interactive.functionBasics} challenge={interactive.challenge} />;
}

function FunctionKindsLabsEntry({ interactive }: FunctionBasicsLabsEntryProps) {
  return <FunctionKindsLabs configuration={interactive.functionKinds} challenge={interactive.challenge} />;
}

function FunctionGraphsLabsEntry({ interactive }: FunctionBasicsLabsEntryProps) {
  return <FunctionGraphsLabs configuration={interactive.functionGraphs} challenge={interactive.challenge} />;
}

function InversesLabsEntry({ interactive }: FunctionBasicsLabsEntryProps) {
  return <InversesLabs configuration={interactive.inverses} challenge={interactive.challenge} />;
}

function ChainLabsEntry({ interactive }: FunctionBasicsLabsEntryProps) {
  return <ChainLabs configuration={interactive.chains} challenge={interactive.challenge} />;
}

function PartialLabsEntry({ interactive }: FunctionBasicsLabsEntryProps) {
  return <PartialLabs configuration={interactive.partial} challenge={interactive.challenge} />;
}

/** Bespoke labs of each topic in the chapter "Fungsi". */
export const FunctionChapterLabs = createChapterLabs({
  "dasar-fungsi": FunctionBasicsLabsEntry,
  "jenis-fungsi": FunctionKindsLabsEntry,
  "fungsi-sebagai-relasi": FunctionGraphsLabsEntry,
  "invers-fungsi": InversesLabsEntry,
  "komposisi-fungsi": ChainLabsEntry,
  "fungsi-parsial": PartialLabsEntry,
});
