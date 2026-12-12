"use client";

import React, { type ComponentType } from "react";
import type { TopicContent } from "@/data/topic-schema";
import { ExtensionalityLabs } from "./labs/ExtensionalityLabs";
import { SubsetsLabs } from "./labs/SubsetsLabs";
import { ImportantSetsLabs } from "./labs/ImportantSetsLabs";
import { UnionsIntersectionsLabs } from "./labs/UnionsIntersectionsLabs";
import { PairsLabs } from "./labs/PairsLabs";
import { RussellLabs } from "./labs/RussellLabs";
import { ReflectionsLabs } from "./labs/ReflectionsLabs";
import { RelationSetLabs } from "./labs/RelSetLabs";
import { PropertiesLabs } from "./labs/PropertiesLabs";
import { ExtensionalityComposition } from "./remotion/ExtensionalityComposition";
import { SubsetsComposition } from "./remotion/SubsetsComposition";
import { ImportantSetsComposition } from "./remotion/ImportantSetsComposition";
import { UnionsIntersectionsComposition } from "./remotion/UnionsIntersectionsComposition";
import { PairsComposition } from "./remotion/PairsComposition";
import { RussellComposition } from "./remotion/RussellComposition";
import { ReflectionsComposition } from "./remotion/ReflectionsComposition";
import { RelationSetComposition } from "./remotion/RelationSetComposition";
import { PropertiesComposition } from "./remotion/PropertiesComposition";
import type { CompositionProps } from "./remotion/StageHeader";

type Interactive = TopicContent["interactive"];

/**
 * Code that is unique per topic (bespoke labs and animation scenes).
 * Everything else about a topic lives in `data/topics/<slug>.json` and
 * `data/catalog/parts.json`. Registering a new topic = one entry here.
 */
export interface TopicModule {
  Labs: ComponentType<{ interactive: Interactive }>;
  Composition: ComponentType<CompositionProps>;
}

function ExtensionalityLabsEntry({ interactive }: { interactive: Interactive }) {
  return <ExtensionalityLabs config={interactive.extensionality} challenge={interactive.challenge} />;
}

function SubsetsLabsEntry({ interactive }: { interactive: Interactive }) {
  return <SubsetsLabs config={interactive.subsets} challenge={interactive.challenge} />;
}

function ImportantSetsLabsEntry({ interactive }: { interactive: Interactive }) {
  return <ImportantSetsLabs config={interactive.importantSets} challenge={interactive.challenge} />;
}

function UnionsLabsEntry({ interactive }: { interactive: Interactive }) {
  return <UnionsIntersectionsLabs config={interactive.unions} challenge={interactive.challenge} />;
}

function PairsLabsEntry({ interactive }: { interactive: Interactive }) {
  return <PairsLabs config={interactive.pairs} challenge={interactive.challenge} />;
}

function RussellLabsEntry({ interactive }: { interactive: Interactive }) {
  return <RussellLabs config={interactive.russell} challenge={interactive.challenge} />;
}

function ReflectionsLabsEntry({ interactive }: { interactive: Interactive }) {
  return <ReflectionsLabs config={interactive.reflections} challenge={interactive.challenge} />;
}

function RelationSetLabsEntry({ interactive }: { interactive: Interactive }) {
  return <RelationSetLabs config={interactive.relationSet} challenge={interactive.challenge} />;
}

function PropertiesLabsEntry({ interactive }: { interactive: Interactive }) {
  return <PropertiesLabs config={interactive.properties} challenge={interactive.challenge} />;
}

export const TOPIC_MODULES: Record<string, TopicModule> = {
  ekstensionalitas: { Labs: ExtensionalityLabsEntry, Composition: ExtensionalityComposition },
  "himpunan-bagian": { Labs: SubsetsLabsEntry, Composition: SubsetsComposition },
  "himpunan-penting": { Labs: ImportantSetsLabsEntry, Composition: ImportantSetsComposition },
  "gabungan-dan-irisan": { Labs: UnionsLabsEntry, Composition: UnionsIntersectionsComposition },
  "pasangan-dan-produk": { Labs: PairsLabsEntry, Composition: PairsComposition },
  "paradoks-russell": { Labs: RussellLabsEntry, Composition: RussellComposition },
  "relasi-sebagai-himpunan": { Labs: RelationSetLabsEntry, Composition: RelationSetComposition },
  "renungan-relasi": { Labs: ReflectionsLabsEntry, Composition: ReflectionsComposition },
  "sifat-khusus-relasi": { Labs: PropertiesLabsEntry, Composition: PropertiesComposition },
};

export function getTopicModule(slug: string): TopicModule | undefined {
  return TOPIC_MODULES[slug];
}
