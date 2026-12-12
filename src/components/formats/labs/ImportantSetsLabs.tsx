"use client";

import React from "react";
import { MathTex } from "@/components/MathTex";
import { NumberLayersCard } from "./NumberLayersCard";
import { BinaryLoomCard } from "./BinaryLoomCard";
import { LabChallengeCard } from "./LabChallengeCard";

export function ImportantSetsLabs() {
  return (
    <div className="space-y-10">
      <NumberLayersCard />
      <BinaryLoomCard />
      <LabChallengeCard
        kicker="Tantangan Detektif (+30 Poin)"
        title={<>Manakah yang Benar tentang Untai Kosong (<MathTex tex="\Lambda" />)?</>}
        options={[
          { id: "opt1", text: "Λ tidak termasuk anggota 𝔹* karena tidak memiliki huruf 0 atau 1.", ok: false },
          { id: "opt2", text: "Λ adalah anggota sah dari 𝔹* dengan panjang len(Λ) = 0, dan {Λ} ≠ ∅.", ok: true },
          { id: "opt3", text: "Λ sama persis dengan angka nol 0 dalam untai biner.", ok: false },
        ]}
        challengeId="chal-imp-lambda"
        challengeTitle="Detektif Untai Kosong Λ terselesaikan!"
        successNote={<><strong>Tepat sekali!</strong> Untai kosong <MathTex tex="\Lambda" /> berpanjang 0, sedangkan untai <MathTex tex="0" /> berpanjang 1. Keduanya anggota <MathTex tex="\mathbb{B}^*" /> yang berbeda!</>}
      />
    </div>
  );
}
