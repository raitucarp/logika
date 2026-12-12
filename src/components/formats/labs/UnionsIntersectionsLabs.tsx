"use client";

import React from "react";
import { MathTex } from "@/components/MathTex";
import { VennPlaygroundCard } from "./VennPlaygroundCard";
import { FamilyOpsCard } from "./FamilyOpsCard";
import { LabChallengeCard } from "./LabChallengeCard";

export function UnionsIntersectionsLabs() {
  return (
    <div className="space-y-10">
      <VennPlaygroundCard />
      <FamilyOpsCard />
      <LabChallengeCard
        kicker="Tantangan Detektif (+30 Poin)"
        title={<>Jika <MathTex tex="A \subseteq B" />, apakah hasil <MathTex tex="A \cup B" /> dan <MathTex tex="A \cap B" />?</>}
        options={[
          { id: "a", text: "A ∪ B = B dan A ∩ B = A", ok: true },
          { id: "b", text: "A ∪ B = A dan A ∩ B = B", ok: false },
          { id: "c", text: "A ∪ B = B \\ A dan A ∩ B = ∅", ok: false },
        ]}
        challengeId="chal-uni-subset"
        challengeTitle="Detektif Penyerapan Himpunan terselesaikan!"
        successNote={<><strong>Brilian!</strong> Karena seluruh isi <MathTex tex="A" /> sudah berada di dalam <MathTex tex="B" />, menggabungkannya menghasilkan <MathTex tex="B" /> dan mengirisnya menyisakan <MathTex tex="A" />.</>}
      />
    </div>
  );
}
