import type { TopicContent } from "@/data/topic-schema";
import { EKSTENSIONALITAS_TOPIC } from "./ekstensionalitas";
import { HIMPUNAN_BAGIAN_TOPIC } from "./himpunan-bagian";
import { HIMPUNAN_PENTING_TOPIC } from "./himpunan-penting";
import { GABUNGAN_DAN_IRISAN_TOPIC } from "./gabungan-dan-irisan";
import { PASANGAN_DAN_PRODUK_TOPIC } from "./pasangan-dan-produk";
import { PARADOKS_RUSSELL_TOPIC } from "./paradoks-russell";

export const PILOT_TOPICS: Record<string, TopicContent> = {
  ekstensionalitas: EKSTENSIONALITAS_TOPIC,
  "himpunan-bagian": HIMPUNAN_BAGIAN_TOPIC,
  "himpunan-penting": HIMPUNAN_PENTING_TOPIC,
  "gabungan-dan-irisan": GABUNGAN_DAN_IRISAN_TOPIC,
  "pasangan-dan-produk": PASANGAN_DAN_PRODUK_TOPIC,
  "paradoks-russell": PARADOKS_RUSSELL_TOPIC,
};

export function getTopicContentBySlug(slug: string): TopicContent | undefined {
  return PILOT_TOPICS[slug];
}
