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
import { OrdersLabs } from "./labs/OrdersLabs";
import { EquivalenceLabs } from "./labs/EquivalenceLabs";
import { GraphsLabs } from "./labs/GraphsLabs";
import { TreesLabs } from "./labs/TreesLabs";
import { OperationsLabs } from "./labs/OperationsLabs";
import { ExtensionalityComposition } from "./remotion/ExtensionalityComposition";
import { SubsetsComposition } from "./remotion/SubsetsComposition";
import { ImportantSetsComposition } from "./remotion/ImportantSetsComposition";
import { UnionsIntersectionsComposition } from "./remotion/UnionsIntersectionsComposition";
import { PairsComposition } from "./remotion/PairsComposition";
import { RussellComposition } from "./remotion/RussellComposition";
import { ReflectionsComposition } from "./remotion/ReflectionsComposition";
import { RelationSetComposition } from "./remotion/RelationSetComposition";
import { PropertiesComposition } from "./remotion/PropertiesComposition";
import { OrdersComposition } from "./remotion/OrdersComposition";
import { EquivalenceComposition } from "./remotion/EquivalenceComposition";
import { GraphsComposition } from "./remotion/GraphsComposition";
import { TreesComposition } from "./remotion/TreesComposition";
import { OperationsComposition } from "./remotion/OperationsComposition";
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

function OrdersLabsEntry({ interactive }: { interactive: Interactive }) {
  return <OrdersLabs config={interactive.orders} challenge={interactive.challenge} />;
}

function EquivalenceLabsEntry({ interactive }: { interactive: Interactive }) {
  return <EquivalenceLabs config={interactive.equivalence} challenge={interactive.challenge} />;
}

function GraphsLabsEntry({ interactive }: { interactive: Interactive }) {
  return <GraphsLabs config={interactive.graphs} challenge={interactive.challenge} />;
}

function TreesLabsEntry({ interactive }: { interactive: Interactive }) {
  return <TreesLabs config={interactive.trees} challenge={interactive.challenge} />;
}

function OperationsLabsEntry({ interactive }: { interactive: Interactive }) {
  return <OperationsLabs config={interactive.operations} challenge={interactive.challenge} />;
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
  "relasi-ekuivalensi": { Labs: EquivalenceLabsEntry, Composition: EquivalenceComposition },
  urutan: { Labs: OrdersLabsEntry, Composition: OrdersComposition },
  graf: { Labs: GraphsLabsEntry, Composition: GraphsComposition },
  pohon: { Labs: TreesLabsEntry, Composition: TreesComposition },
  "operasi-relasi": { Labs: OperationsLabsEntry, Composition: OperationsComposition },
};

export function getTopicModule(slug: string): TopicModule | undefined {
  return TOPIC_MODULES[slug];
}
