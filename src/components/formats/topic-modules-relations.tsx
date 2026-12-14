"use client";

import React from "react";
import { RelationSetLabs } from "./labs/RelSetLabs";
import { ReflectionsLabs } from "./labs/ReflectionsLabs";
import { PropertiesLabs } from "./labs/PropertiesLabs";
import { EquivalenceLabs } from "./labs/EquivalenceLabs";
import { OrdersLabs } from "./labs/OrdersLabs";
import { GraphsLabs } from "./labs/GraphsLabs";
import { TreesLabs } from "./labs/TreesLabs";
import { OperationsLabs } from "./labs/OperationsLabs";
import { RelationSetComposition } from "./remotion/RelationSetComposition";
import { ReflectionsComposition } from "./remotion/ReflectionsComposition";
import { PropertiesComposition } from "./remotion/PropertiesComposition";
import { EquivalenceComposition } from "./remotion/EquivalenceComposition";
import { OrdersComposition } from "./remotion/OrdersComposition";
import { GraphsComposition } from "./remotion/GraphsComposition";
import { TreesComposition } from "./remotion/TreesComposition";
import { OperationsComposition } from "./remotion/OperationsComposition";
import type { Interactive, TopicModule } from "./topic-module-types";

function RelationSetLabsEntry({ interactive }: { interactive: Interactive }) {
  return <RelationSetLabs config={interactive.relationSet} challenge={interactive.challenge} />;
}

function ReflectionsLabsEntry({ interactive }: { interactive: Interactive }) {
  return <ReflectionsLabs config={interactive.reflections} challenge={interactive.challenge} />;
}

function PropertiesLabsEntry({ interactive }: { interactive: Interactive }) {
  return <PropertiesLabs config={interactive.properties} challenge={interactive.challenge} />;
}

function EquivalenceLabsEntry({ interactive }: { interactive: Interactive }) {
  return <EquivalenceLabs config={interactive.equivalence} challenge={interactive.challenge} />;
}

function OrdersLabsEntry({ interactive }: { interactive: Interactive }) {
  return <OrdersLabs config={interactive.orders} challenge={interactive.challenge} />;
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

/** Bespoke labs and animation of each topic in the chapter "Relasi". */
export const RELATION_TOPIC_MODULES: Record<string, TopicModule> = {
  "relasi-sebagai-himpunan": { Labs: RelationSetLabsEntry, Composition: RelationSetComposition },
  "renungan-relasi": { Labs: ReflectionsLabsEntry, Composition: ReflectionsComposition },
  "sifat-khusus-relasi": { Labs: PropertiesLabsEntry, Composition: PropertiesComposition },
  "relasi-ekuivalensi": { Labs: EquivalenceLabsEntry, Composition: EquivalenceComposition },
  urutan: { Labs: OrdersLabsEntry, Composition: OrdersComposition },
  graf: { Labs: GraphsLabsEntry, Composition: GraphsComposition },
  pohon: { Labs: TreesLabsEntry, Composition: TreesComposition },
  "operasi-relasi": { Labs: OperationsLabsEntry, Composition: OperationsComposition },
};
