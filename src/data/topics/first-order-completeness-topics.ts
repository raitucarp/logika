import type { TopicContent } from "@/data/topic-schema";
import { ATURAN_DAN_DERIVASI_AKSIOMATIK_ORDE_PERTAMA_TOPIC } from "./aturan-dan-derivasi-aksiomatik-orde-pertama";
import { AKSIOMA_PERAKIT_AKSIOMATIK_ORDE_PERTAMA_TOPIC } from "./aksioma-perakit-aksiomatik-orde-pertama";
import { AKSIOMA_KUANTOR_AKSIOMATIK_ORDE_PERTAMA_TOPIC } from "./aksioma-kuantor-aksiomatik-orde-pertama";
import { CONTOH_DERIVASI_AKSIOMATIK_ORDE_PERTAMA_TOPIC } from "./contoh-derivasi-aksiomatik-orde-pertama";
import { DERIVASI_BERKUANTOR_AKSIOMATIK_ORDE_PERTAMA_TOPIC } from "./derivasi-berkuantor-aksiomatik-orde-pertama";
import { GAGASAN_TEORI_BUKTI_AKSIOMATIK_ORDE_PERTAMA_TOPIC } from "./gagasan-teori-bukti-aksiomatik-orde-pertama";
import { TEOREMA_DEDUKSI_AKSIOMATIK_ORDE_PERTAMA_TOPIC } from "./teorema-deduksi-aksiomatik-orde-pertama";
import { TEOREMA_DEDUKSI_BERKUANTOR_AKSIOMATIK_ORDE_PERTAMA_TOPIC } from "./teorema-deduksi-berkuantor-aksiomatik-orde-pertama";
import { KETERTURUNAN_DAN_KONSISTENSI_AKSIOMATIK_ORDE_PERTAMA_TOPIC } from "./keterturunan-dan-konsistensi-aksiomatik-orde-pertama";
import { KETERTURUNAN_DAN_PERAKIT_AKSIOMATIK_ORDE_PERTAMA_TOPIC } from "./keterturunan-dan-perakit-aksiomatik-orde-pertama";
import { KETERTURUNAN_DAN_KUANTOR_AKSIOMATIK_ORDE_PERTAMA_TOPIC } from "./keterturunan-dan-kuantor-aksiomatik-orde-pertama";
import { KESEHATAN_AKSIOMATIK_ORDE_PERTAMA_TOPIC } from "./kesehatan-aksiomatik-orde-pertama";
import { DERIVASI_IDENTITAS_AKSIOMATIK_ORDE_PERTAMA_TOPIC } from "./derivasi-identitas-aksiomatik-orde-pertama";
import { MENUJU_KELENGKAPAN_ORDE_PERTAMA_TOPIC } from "./menuju-kelengkapan-orde-pertama";
import { RANGKA_BUKTI_KELENGKAPAN_ORDE_PERTAMA_TOPIC } from "./rangka-bukti-kelengkapan-orde-pertama";
import { HIMPUNAN_KONSISTEN_LENGKAP_ORDE_PERTAMA_TOPIC } from "./himpunan-konsisten-lengkap-orde-pertama";
import { PERLUASAN_HENKIN_TOPIC } from "./perluasan-henkin";
import { LEMA_LINDENBAUM_ORDE_PERTAMA_TOPIC } from "./lema-lindenbaum-orde-pertama";
import { MEMBANGUN_MODEL_ORDE_PERTAMA_TOPIC } from "./membangun-model-orde-pertama";
import { IDENTITAS_DALAM_MODEL_KANONIK_TOPIC } from "./identitas-dalam-model-kanonik";
import { TEOREMA_KELENGKAPAN_ORDE_PERTAMA_TOPIC } from "./teorema-kelengkapan-orde-pertama";
import { TEOREMA_KEKOMPAKAN_ORDE_PERTAMA_TOPIC } from "./teorema-kekompakan-orde-pertama";
import { BUKTI_LANGSUNG_KEKOMPAKAN_ORDE_PERTAMA_TOPIC } from "./bukti-langsung-kekompakan-orde-pertama";
import { TEOREMA_LOWENHEIM_SKOLEM_TOPIC } from "./teorema-lowenheim-skolem";
import { MENGAPA_MELAMPAUI_ORDE_PERTAMA_TOPIC } from "./mengapa-melampaui-orde-pertama";
import { LOGIKA_BANYAK_JENIS_TOPIC } from "./logika-banyak-jenis";
import { SEKILAS_LOGIKA_ORDE_KEDUA_TOPIC } from "./sekilas-logika-orde-kedua";
import { LOGIKA_ORDE_TINGGI_TOPIC } from "./logika-orde-tinggi";
import { SEKILAS_LOGIKA_INTUISIONISTIK_TOPIC } from "./sekilas-logika-intuisionistik";
import { SEKILAS_LOGIKA_MODAL_TOPIC } from "./sekilas-logika-modal";
import { LOGIKA_LAINNYA_TOPIC } from "./logika-lainnya";

/** Sections of the first-order logic part: axiomatic derivations, completeness and what lies beyond (chapters 22 to 24). */
export const FIRST_ORDER_COMPLETENESS_TOPICS: Record<string, TopicContent> = {
  "aturan-dan-derivasi-aksiomatik-orde-pertama": ATURAN_DAN_DERIVASI_AKSIOMATIK_ORDE_PERTAMA_TOPIC,
  "aksioma-perakit-aksiomatik-orde-pertama": AKSIOMA_PERAKIT_AKSIOMATIK_ORDE_PERTAMA_TOPIC,
  "aksioma-kuantor-aksiomatik-orde-pertama": AKSIOMA_KUANTOR_AKSIOMATIK_ORDE_PERTAMA_TOPIC,
  "contoh-derivasi-aksiomatik-orde-pertama": CONTOH_DERIVASI_AKSIOMATIK_ORDE_PERTAMA_TOPIC,
  "derivasi-berkuantor-aksiomatik-orde-pertama": DERIVASI_BERKUANTOR_AKSIOMATIK_ORDE_PERTAMA_TOPIC,
  "gagasan-teori-bukti-aksiomatik-orde-pertama": GAGASAN_TEORI_BUKTI_AKSIOMATIK_ORDE_PERTAMA_TOPIC,
  "teorema-deduksi-aksiomatik-orde-pertama": TEOREMA_DEDUKSI_AKSIOMATIK_ORDE_PERTAMA_TOPIC,
  "teorema-deduksi-berkuantor-aksiomatik-orde-pertama": TEOREMA_DEDUKSI_BERKUANTOR_AKSIOMATIK_ORDE_PERTAMA_TOPIC,
  "keterturunan-dan-konsistensi-aksiomatik-orde-pertama": KETERTURUNAN_DAN_KONSISTENSI_AKSIOMATIK_ORDE_PERTAMA_TOPIC,
  "keterturunan-dan-perakit-aksiomatik-orde-pertama": KETERTURUNAN_DAN_PERAKIT_AKSIOMATIK_ORDE_PERTAMA_TOPIC,
  "keterturunan-dan-kuantor-aksiomatik-orde-pertama": KETERTURUNAN_DAN_KUANTOR_AKSIOMATIK_ORDE_PERTAMA_TOPIC,
  "kesehatan-aksiomatik-orde-pertama": KESEHATAN_AKSIOMATIK_ORDE_PERTAMA_TOPIC,
  "derivasi-identitas-aksiomatik-orde-pertama": DERIVASI_IDENTITAS_AKSIOMATIK_ORDE_PERTAMA_TOPIC,
  "menuju-kelengkapan-orde-pertama": MENUJU_KELENGKAPAN_ORDE_PERTAMA_TOPIC,
  "rangka-bukti-kelengkapan-orde-pertama": RANGKA_BUKTI_KELENGKAPAN_ORDE_PERTAMA_TOPIC,
  "himpunan-konsisten-lengkap-orde-pertama": HIMPUNAN_KONSISTEN_LENGKAP_ORDE_PERTAMA_TOPIC,
  "perluasan-henkin": PERLUASAN_HENKIN_TOPIC,
  "lema-lindenbaum-orde-pertama": LEMA_LINDENBAUM_ORDE_PERTAMA_TOPIC,
  "membangun-model-orde-pertama": MEMBANGUN_MODEL_ORDE_PERTAMA_TOPIC,
  "identitas-dalam-model-kanonik": IDENTITAS_DALAM_MODEL_KANONIK_TOPIC,
  "teorema-kelengkapan-orde-pertama": TEOREMA_KELENGKAPAN_ORDE_PERTAMA_TOPIC,
  "teorema-kekompakan-orde-pertama": TEOREMA_KEKOMPAKAN_ORDE_PERTAMA_TOPIC,
  "bukti-langsung-kekompakan-orde-pertama": BUKTI_LANGSUNG_KEKOMPAKAN_ORDE_PERTAMA_TOPIC,
  "teorema-lowenheim-skolem": TEOREMA_LOWENHEIM_SKOLEM_TOPIC,
  "mengapa-melampaui-orde-pertama": MENGAPA_MELAMPAUI_ORDE_PERTAMA_TOPIC,
  "logika-banyak-jenis": LOGIKA_BANYAK_JENIS_TOPIC,
  "sekilas-logika-orde-kedua": SEKILAS_LOGIKA_ORDE_KEDUA_TOPIC,
  "logika-orde-tinggi": LOGIKA_ORDE_TINGGI_TOPIC,
  "sekilas-logika-intuisionistik": SEKILAS_LOGIKA_INTUISIONISTIK_TOPIC,
  "sekilas-logika-modal": SEKILAS_LOGIKA_MODAL_TOPIC,
  "logika-lainnya": LOGIKA_LAINNYA_TOPIC,
};
