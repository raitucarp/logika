import type { TopicContent } from "@/data/topic-schema";
import { MENGAPA_ORDE_KEDUA_TOPIC } from "./mengapa-orde-kedua";
import { TERM_DAN_FORMULA_ORDE_KEDUA_TOPIC } from "./term-dan-formula-orde-kedua";
import { PEMENUHAN_ORDE_KEDUA_TOPIC } from "./pemenuhan-orde-kedua";
import { GAGASAN_SEMANTIK_ORDE_KEDUA_TOPIC } from "./gagasan-semantik-orde-kedua";
import { DAYA_UNGKAP_ORDE_KEDUA_TOPIC } from "./daya-ungkap-orde-kedua";
import { DOMAIN_TAKHINGGA_DAN_TERCACAH_TOPIC } from "./domain-takhingga-dan-tercacah";
import { MENGAPA_METATEORI_ORDE_KEDUA_TOPIC } from "./mengapa-metateori-orde-kedua";
import { ARITMETIKA_ORDE_KEDUA_TOPIC } from "./aritmetika-orde-kedua";
import { ORDE_KEDUA_TAK_TERAKSIOMAKAN_TOPIC } from "./orde-kedua-tak-teraksiomakan";
import { ORDE_KEDUA_TAK_KOMPAK_TOPIC } from "./orde-kedua-tak-kompak";
import { LOWENHEIM_SKOLEM_GAGAL_TOPIC } from "./lowenheim-skolem-gagal";
import { MENGAPA_ORDE_KEDUA_DAN_HIMPUNAN_TOPIC } from "./mengapa-orde-kedua-dan-himpunan";
import { MEMBANDINGKAN_HIMPUNAN_ORDE_KEDUA_TOPIC } from "./membandingkan-himpunan-orde-kedua";
import { KARDINALITAS_ORDE_KEDUA_TOPIC } from "./kardinalitas-orde-kedua";
import { DAYA_KONTINUM_ORDE_KEDUA_TOPIC } from "./daya-kontinum-orde-kedua";

/** Sections of the second-order logic part, chapter by chapter. */
export const SECOND_ORDER_TOPICS: Record<string, TopicContent> = {
  "mengapa-orde-kedua": MENGAPA_ORDE_KEDUA_TOPIC,
  "term-dan-formula-orde-kedua": TERM_DAN_FORMULA_ORDE_KEDUA_TOPIC,
  "pemenuhan-orde-kedua": PEMENUHAN_ORDE_KEDUA_TOPIC,
  "gagasan-semantik-orde-kedua": GAGASAN_SEMANTIK_ORDE_KEDUA_TOPIC,
  "daya-ungkap-orde-kedua": DAYA_UNGKAP_ORDE_KEDUA_TOPIC,
  "domain-takhingga-dan-tercacah": DOMAIN_TAKHINGGA_DAN_TERCACAH_TOPIC,
  "mengapa-metateori-orde-kedua": MENGAPA_METATEORI_ORDE_KEDUA_TOPIC,
  "aritmetika-orde-kedua": ARITMETIKA_ORDE_KEDUA_TOPIC,
  "orde-kedua-tak-teraksiomakan": ORDE_KEDUA_TAK_TERAKSIOMAKAN_TOPIC,
  "orde-kedua-tak-kompak": ORDE_KEDUA_TAK_KOMPAK_TOPIC,
  "lowenheim-skolem-gagal": LOWENHEIM_SKOLEM_GAGAL_TOPIC,
  "mengapa-orde-kedua-dan-himpunan": MENGAPA_ORDE_KEDUA_DAN_HIMPUNAN_TOPIC,
  "membandingkan-himpunan-orde-kedua": MEMBANDINGKAN_HIMPUNAN_ORDE_KEDUA_TOPIC,
  "kardinalitas-orde-kedua": KARDINALITAS_ORDE_KEDUA_TOPIC,
  "daya-kontinum-orde-kedua": DAYA_KONTINUM_ORDE_KEDUA_TOPIC,
};
