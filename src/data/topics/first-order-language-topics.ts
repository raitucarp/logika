import type { TopicContent } from "@/data/topic-schema";
import { MENGENAL_ORDE_PERTAMA_TOPIC } from "./mengenal-orde-pertama";
import { SEKILAS_SINTAKS_ORDE_PERTAMA_TOPIC } from "./sekilas-sintaks-orde-pertama";
import { SEKILAS_FORMULA_ORDE_PERTAMA_TOPIC } from "./sekilas-formula-orde-pertama";
import { SEKILAS_KETERPENUHAN_ORDE_PERTAMA_TOPIC } from "./sekilas-keterpenuhan-orde-pertama";
import { SEKILAS_KALIMAT_ORDE_PERTAMA_TOPIC } from "./sekilas-kalimat-orde-pertama";
import { SEKILAS_GAGASAN_SEMANTIK_ORDE_PERTAMA_TOPIC } from "./sekilas-gagasan-semantik-orde-pertama";
import { SEKILAS_SUBSTITUSI_TOPIC } from "./sekilas-substitusi";
import { SEKILAS_MODEL_DAN_TEORI_TOPIC } from "./sekilas-model-dan-teori";
import { SEKILAS_KESEHATAN_DAN_KELENGKAPAN_TOPIC } from "./sekilas-kesehatan-dan-kelengkapan";
import { MENGAPA_BAHASA_ORDE_PERTAMA_TOPIC } from "./mengapa-bahasa-orde-pertama";
import { BAHASA_ORDE_PERTAMA_TOPIC } from "./bahasa-orde-pertama";
import { TERM_DAN_FORMULA_TOPIC } from "./term-dan-formula";
import { KETERBACAAN_TUNGGAL_TOPIC } from "./keterbacaan-tunggal";
import { OPERATOR_UTAMA_TOPIC } from "./operator-utama";
import { SUBFORMULA_TOPIC } from "./subformula";
import { BARISAN_PEMBENTUKAN_ORDE_PERTAMA_TOPIC } from "./barisan-pembentukan-orde-pertama";
import { VARIABEL_BEBAS_DAN_KALIMAT_TOPIC } from "./variabel-bebas-dan-kalimat";
import { SUBSTITUSI_ORDE_PERTAMA_TOPIC } from "./substitusi-orde-pertama";
import { MENGAPA_SEMANTIK_ORDE_PERTAMA_TOPIC } from "./mengapa-semantik-orde-pertama";
import { STRUKTUR_ORDE_PERTAMA_TOPIC } from "./struktur-orde-pertama";
import { STRUKTUR_TERLIPUT_TOPIC } from "./struktur-terliput";
import { KETERPENUHAN_FORMULA_ORDE_PERTAMA_TOPIC } from "./keterpenuhan-formula-orde-pertama";
import { PENUGASAN_VARIABEL_TOPIC } from "./penugasan-variabel";
import { EKSTENSIONALITAS_SEMANTIK_TOPIC } from "./ekstensionalitas-semantik";
import { GAGASAN_SEMANTIK_ORDE_PERTAMA_TOPIC } from "./gagasan-semantik-orde-pertama";
import { TEORI_DAN_MODEL_TOPIC } from "./teori-dan-model";
import { MENGUNGKAP_SIFAT_STRUKTUR_TOPIC } from "./mengungkap-sifat-struktur";
import { CONTOH_TEORI_ORDE_PERTAMA_TOPIC } from "./contoh-teori-orde-pertama";
import { MENGUNGKAP_RELASI_STRUKTUR_TOPIC } from "./mengungkap-relasi-struktur";
import { TEORI_HIMPUNAN_ORDE_PERTAMA_TOPIC } from "./teori-himpunan-orde-pertama";
import { MENGUNGKAP_UKURAN_STRUKTUR_TOPIC } from "./mengungkap-ukuran-struktur";
import { MENGAPA_DERIVASI_ORDE_PERTAMA_TOPIC } from "./mengapa-derivasi-orde-pertama";
import { SEKILAS_SEKUEN_ORDE_PERTAMA_TOPIC } from "./sekilas-sekuen-orde-pertama";
import { SEKILAS_DEDUKSI_ALAMI_ORDE_PERTAMA_TOPIC } from "./sekilas-deduksi-alami-orde-pertama";
import { SEKILAS_TABLO_ORDE_PERTAMA_TOPIC } from "./sekilas-tablo-orde-pertama";
import { SEKILAS_AKSIOMATIK_ORDE_PERTAMA_TOPIC } from "./sekilas-aksiomatik-orde-pertama";

/** Sections of the first-order logic part: language, semantics, theories and derivation systems (chapters 14 to 18). */
export const FIRST_ORDER_LANGUAGE_TOPICS: Record<string, TopicContent> = {
  "mengenal-orde-pertama": MENGENAL_ORDE_PERTAMA_TOPIC,
  "sekilas-sintaks-orde-pertama": SEKILAS_SINTAKS_ORDE_PERTAMA_TOPIC,
  "sekilas-formula-orde-pertama": SEKILAS_FORMULA_ORDE_PERTAMA_TOPIC,
  "sekilas-keterpenuhan-orde-pertama": SEKILAS_KETERPENUHAN_ORDE_PERTAMA_TOPIC,
  "sekilas-kalimat-orde-pertama": SEKILAS_KALIMAT_ORDE_PERTAMA_TOPIC,
  "sekilas-gagasan-semantik-orde-pertama": SEKILAS_GAGASAN_SEMANTIK_ORDE_PERTAMA_TOPIC,
  "sekilas-substitusi": SEKILAS_SUBSTITUSI_TOPIC,
  "sekilas-model-dan-teori": SEKILAS_MODEL_DAN_TEORI_TOPIC,
  "sekilas-kesehatan-dan-kelengkapan": SEKILAS_KESEHATAN_DAN_KELENGKAPAN_TOPIC,
  "mengapa-bahasa-orde-pertama": MENGAPA_BAHASA_ORDE_PERTAMA_TOPIC,
  "bahasa-orde-pertama": BAHASA_ORDE_PERTAMA_TOPIC,
  "term-dan-formula": TERM_DAN_FORMULA_TOPIC,
  "keterbacaan-tunggal": KETERBACAAN_TUNGGAL_TOPIC,
  "operator-utama": OPERATOR_UTAMA_TOPIC,
  subformula: SUBFORMULA_TOPIC,
  "barisan-pembentukan-orde-pertama": BARISAN_PEMBENTUKAN_ORDE_PERTAMA_TOPIC,
  "variabel-bebas-dan-kalimat": VARIABEL_BEBAS_DAN_KALIMAT_TOPIC,
  "substitusi-orde-pertama": SUBSTITUSI_ORDE_PERTAMA_TOPIC,
  "mengapa-semantik-orde-pertama": MENGAPA_SEMANTIK_ORDE_PERTAMA_TOPIC,
  "struktur-orde-pertama": STRUKTUR_ORDE_PERTAMA_TOPIC,
  "struktur-terliput": STRUKTUR_TERLIPUT_TOPIC,
  "keterpenuhan-formula-orde-pertama": KETERPENUHAN_FORMULA_ORDE_PERTAMA_TOPIC,
  "penugasan-variabel": PENUGASAN_VARIABEL_TOPIC,
  "ekstensionalitas-semantik": EKSTENSIONALITAS_SEMANTIK_TOPIC,
  "gagasan-semantik-orde-pertama": GAGASAN_SEMANTIK_ORDE_PERTAMA_TOPIC,
  "teori-dan-model": TEORI_DAN_MODEL_TOPIC,
  "mengungkap-sifat-struktur": MENGUNGKAP_SIFAT_STRUKTUR_TOPIC,
  "contoh-teori-orde-pertama": CONTOH_TEORI_ORDE_PERTAMA_TOPIC,
  "mengungkap-relasi-struktur": MENGUNGKAP_RELASI_STRUKTUR_TOPIC,
  "teori-himpunan-orde-pertama": TEORI_HIMPUNAN_ORDE_PERTAMA_TOPIC,
  "mengungkap-ukuran-struktur": MENGUNGKAP_UKURAN_STRUKTUR_TOPIC,
  "mengapa-derivasi-orde-pertama": MENGAPA_DERIVASI_ORDE_PERTAMA_TOPIC,
  "sekilas-sekuen-orde-pertama": SEKILAS_SEKUEN_ORDE_PERTAMA_TOPIC,
  "sekilas-deduksi-alami-orde-pertama": SEKILAS_DEDUKSI_ALAMI_ORDE_PERTAMA_TOPIC,
  "sekilas-tablo-orde-pertama": SEKILAS_TABLO_ORDE_PERTAMA_TOPIC,
  "sekilas-aksiomatik-orde-pertama": SEKILAS_AKSIOMATIK_ORDE_PERTAMA_TOPIC,
};
