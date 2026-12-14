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

function FunctionBasicsLabsEntry({ interactive }: { interactive: Interactive }) {
  return <FunctionBasicsLabs config={interactive.functionBasics} challenge={interactive.challenge} />;
}

function FunctionKindsLabsEntry({ interactive }: { interactive: Interactive }) {
  return <FunctionKindsLabs config={interactive.functionKinds} challenge={interactive.challenge} />;
}

function FunctionGraphsLabsEntry({ interactive }: { interactive: Interactive }) {
  return <FunctionGraphsLabs config={interactive.functionGraphs} challenge={interactive.challenge} />;
}

function InversesLabsEntry({ interactive }: { interactive: Interactive }) {
  return <InversesLabs config={interactive.inverses} challenge={interactive.challenge} />;
}

function ChainLabsEntry({ interactive }: { interactive: Interactive }) {
  return <ChainLabs config={interactive.chains} challenge={interactive.challenge} />;
}

function PartialLabsEntry({ interactive }: { interactive: Interactive }) {
  return <PartialLabs config={interactive.partial} challenge={interactive.challenge} />;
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
