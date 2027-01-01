import type { TopicContent } from "@/data/topic-schema";
import { MENUJU_KELENGKAPAN_TOPIC } from "./menuju-kelengkapan";
import { RANGKA_BUKTI_KELENGKAPAN_TOPIC } from "./rangka-bukti-kelengkapan";
import { HIMPUNAN_KONSISTEN_LENGKAP_TOPIC } from "./himpunan-konsisten-lengkap";
import { LEMA_LINDENBAUM_TOPIC } from "./lema-lindenbaum";
import { MEMBANGUN_MODEL_PROPOSISI_TOPIC } from "./membangun-model-proposisi";
import { TEOREMA_KELENGKAPAN_PROPOSISI_TOPIC } from "./teorema-kelengkapan-proposisi";
import { TEOREMA_KEKOMPAKAN_PROPOSISI_TOPIC } from "./teorema-kekompakan-proposisi";
import { BUKTI_LANGSUNG_KEKOMPAKAN_PROPOSISI_TOPIC } from "./bukti-langsung-kekompakan-proposisi";

/** Sections of the propositional completeness chapter: Lindenbaum, the truth lemma, completeness and compactness. */
export const COMPLETENESS_TOPICS: Record<string, TopicContent> = {
  "menuju-kelengkapan": MENUJU_KELENGKAPAN_TOPIC,
  "rangka-bukti-kelengkapan": RANGKA_BUKTI_KELENGKAPAN_TOPIC,
  "himpunan-konsisten-lengkap": HIMPUNAN_KONSISTEN_LENGKAP_TOPIC,
  "lema-lindenbaum": LEMA_LINDENBAUM_TOPIC,
  "membangun-model-proposisi": MEMBANGUN_MODEL_PROPOSISI_TOPIC,
  "teorema-kelengkapan-proposisi": TEOREMA_KELENGKAPAN_PROPOSISI_TOPIC,
  "teorema-kekompakan-proposisi": TEOREMA_KEKOMPAKAN_PROPOSISI_TOPIC,
  "bukti-langsung-kekompakan-proposisi": BUKTI_LANGSUNG_KEKOMPAKAN_PROPOSISI_TOPIC,
};
