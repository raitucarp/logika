"use client";

import React from "react";
import { FunctionBasicsLabs } from "./labs/FunctionBasicsLabs";
import { FunctionKindsLabs } from "./labs/FunctionKindsLabs";
import { FunctionGraphsLabs } from "./labs/FunctionGraphsLabs";
import { InversesLabs } from "./labs/InversesLabs";
import { ChainLabs } from "./labs/ChainLabs";
import { PartialLabs } from "./labs/PartialLabs";
import { FunctionBasicsComposition } from "./remotion/FunctionBasicsComposition";
import { FunctionKindsComposition } from "./remotion/FunctionKindsComposition";
import { FunctionGraphsComposition } from "./remotion/FunctionGraphsComposition";
import { InversesComposition } from "./remotion/InversesComposition";
import { ChainComposition } from "./remotion/ChainComposition";
import { PartialComposition } from "./remotion/PartialComposition";
import type { Interactive, TopicModule } from "./topic-module-types";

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

/** Bespoke labs and animation of each topic in the chapter "Fungsi". */
export const FUNCTION_TOPIC_MODULES: Record<string, TopicModule> = {
  "dasar-fungsi": { Labs: FunctionBasicsLabsEntry, Composition: FunctionBasicsComposition },
  "jenis-fungsi": { Labs: FunctionKindsLabsEntry, Composition: FunctionKindsComposition },
  "fungsi-sebagai-relasi": { Labs: FunctionGraphsLabsEntry, Composition: FunctionGraphsComposition },
  "invers-fungsi": { Labs: InversesLabsEntry, Composition: InversesComposition },
  "komposisi-fungsi": { Labs: ChainLabsEntry, Composition: ChainComposition },
  "fungsi-parsial": { Labs: PartialLabsEntry, Composition: PartialComposition },
};
