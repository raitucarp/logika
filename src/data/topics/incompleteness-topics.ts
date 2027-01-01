import type { TopicContent } from "@/data/topic-schema";
import { LATAR_SEJARAH_KETAKLENGKAPAN_TOPIC } from "./latar-sejarah-ketaklengkapan";
import { DEFINISI_DASAR_KETAKLENGKAPAN_TOPIC } from "./definisi-dasar-ketaklengkapan";
import { SEKILAS_HASIL_KETAKLENGKAPAN_TOPIC } from "./sekilas-hasil-ketaklengkapan";
import { KETAKTERPUTUSAN_DAN_KETAKLENGKAPAN_TOPIC } from "./ketakterputusan-dan-ketaklengkapan";
import { MENGAPA_ARITMETISASI_TOPIC } from "./mengapa-aritmetisasi";
import { MENYANDIKAN_SIMBOL_TOPIC } from "./menyandikan-simbol";
import { MENYANDIKAN_TERM_TOPIC } from "./menyandikan-term";
import { MENYANDIKAN_FORMULA_TOPIC } from "./menyandikan-formula";
import { SUBSTITUSI_TERSANDI_TOPIC } from "./substitusi-tersandi";
import { DERIVASI_SEKUEN_TERSANDI_TOPIC } from "./derivasi-sekuen-tersandi";
import { DEDUKSI_ALAMI_TERSANDI_TOPIC } from "./deduksi-alami-tersandi";
import { DERIVASI_AKSIOMATIK_TERSANDI_TOPIC } from "./derivasi-aksiomatik-tersandi";
import { MENGAPA_KETERWAKILAN_TOPIC } from "./mengapa-keterwakilan";
import { TERWAKILI_BERARTI_TERHITUNG_TOPIC } from "./terwakili-berarti-terhitung";
import { LEMA_FUNGSI_BETA_TOPIC } from "./lema-fungsi-beta";
import { MENIRU_REKURSI_PRIMITIF_TOPIC } from "./meniru-rekursi-primitif";
import { FUNGSI_DASAR_TERWAKILI_TOPIC } from "./fungsi-dasar-terwakili";
import { KOMPOSISI_TERWAKILI_TOPIC } from "./komposisi-terwakili";
import { MINIMISASI_TERATUR_TERWAKILI_TOPIC } from "./minimisasi-teratur-terwakili";
import { FUNGSI_TERHITUNG_TERWAKILI_TOPIC } from "./fungsi-terhitung-terwakili";
import { MEWAKILI_RELASI_TOPIC } from "./mewakili-relasi";
import { KETAKTERPUTUSAN_ARITMETIKA_ROBINSON_TOPIC } from "./ketakterputusan-aritmetika-robinson";
import { KELENGKAPAN_SIGMA_SATU_TOPIC } from "./kelengkapan-sigma-satu";
import { MENGAPA_TEORI_DAN_KOMPUTABILITAS_TOPIC } from "./mengapa-teori-dan-komputabilitas";
import { ARITMETIKA_ROBINSON_TERCACAH_LENGKAP_TOPIC } from "./aritmetika-robinson-tercacah-lengkap";
import { PERLUASAN_KONSISTEN_OMEGA_ARITMETIKA_ROBINSON_TOPIC } from "./perluasan-konsisten-omega-aritmetika-robinson";
import { PERLUASAN_KONSISTEN_ARITMETIKA_ROBINSON_TOPIC } from "./perluasan-konsisten-aritmetika-robinson";
import { TEORI_TERAKSIOMAKAN_TOPIC } from "./teori-teraksiomakan";
import { TEORI_LENGKAP_TERPUTUSKAN_TOPIC } from "./teori-lengkap-terputuskan";
import { ARITMETIKA_ROBINSON_TANPA_PERLUASAN_LENGKAP_TOPIC } from "./aritmetika-robinson-tanpa-perluasan-lengkap";
import { KETAKTERPISAHAN_TERHITUNG_TOPIC } from "./ketakterpisahan-terhitung";
import { TEORI_KONSISTEN_DENGAN_ARITMETIKA_ROBINSON_TOPIC } from "./teori-konsisten-dengan-aritmetika-robinson";
import { TEORI_PENAFSIR_ARITMETIKA_ROBINSON_TOPIC } from "./teori-penafsir-aritmetika-robinson";
import { MENGAPA_KETAKLENGKAPAN_KETERBUKTIAN_TOPIC } from "./mengapa-ketaklengkapan-keterbuktian";
import { LEMA_TITIK_TETAP_TOPIC } from "./lema-titik-tetap";
import { TEOREMA_KETAKLENGKAPAN_PERTAMA_TOPIC } from "./teorema-ketaklengkapan-pertama";
import { TEOREMA_ROSSER_TOPIC } from "./teorema-rosser";
import { MAKALAH_ASLI_GODEL_TOPIC } from "./makalah-asli-godel";
import { SYARAT_KETERTURUNAN_ARITMETIKA_PEANO_TOPIC } from "./syarat-keterturunan-aritmetika-peano";
import { TEOREMA_KETAKLENGKAPAN_KEDUA_TOPIC } from "./teorema-ketaklengkapan-kedua";
import { TEOREMA_LOB_TOPIC } from "./teorema-lob";
import { KETAKTERDEFINISIAN_KEBENARAN_TOPIC } from "./ketakterdefinisian-kebenaran";

/** Sections of the incompleteness part, chapter by chapter. */
export const INCOMPLETENESS_TOPICS: Record<string, TopicContent> = {
  "latar-sejarah-ketaklengkapan": LATAR_SEJARAH_KETAKLENGKAPAN_TOPIC,
  "definisi-dasar-ketaklengkapan": DEFINISI_DASAR_KETAKLENGKAPAN_TOPIC,
  "sekilas-hasil-ketaklengkapan": SEKILAS_HASIL_KETAKLENGKAPAN_TOPIC,
  "ketakterputusan-dan-ketaklengkapan": KETAKTERPUTUSAN_DAN_KETAKLENGKAPAN_TOPIC,
  "mengapa-aritmetisasi": MENGAPA_ARITMETISASI_TOPIC,
  "menyandikan-simbol": MENYANDIKAN_SIMBOL_TOPIC,
  "menyandikan-term": MENYANDIKAN_TERM_TOPIC,
  "menyandikan-formula": MENYANDIKAN_FORMULA_TOPIC,
  "substitusi-tersandi": SUBSTITUSI_TERSANDI_TOPIC,
  "derivasi-sekuen-tersandi": DERIVASI_SEKUEN_TERSANDI_TOPIC,
  "deduksi-alami-tersandi": DEDUKSI_ALAMI_TERSANDI_TOPIC,
  "derivasi-aksiomatik-tersandi": DERIVASI_AKSIOMATIK_TERSANDI_TOPIC,
  "mengapa-keterwakilan": MENGAPA_KETERWAKILAN_TOPIC,
  "terwakili-berarti-terhitung": TERWAKILI_BERARTI_TERHITUNG_TOPIC,
  "lema-fungsi-beta": LEMA_FUNGSI_BETA_TOPIC,
  "meniru-rekursi-primitif": MENIRU_REKURSI_PRIMITIF_TOPIC,
  "fungsi-dasar-terwakili": FUNGSI_DASAR_TERWAKILI_TOPIC,
  "komposisi-terwakili": KOMPOSISI_TERWAKILI_TOPIC,
  "minimisasi-teratur-terwakili": MINIMISASI_TERATUR_TERWAKILI_TOPIC,
  "fungsi-terhitung-terwakili": FUNGSI_TERHITUNG_TERWAKILI_TOPIC,
  "mewakili-relasi": MEWAKILI_RELASI_TOPIC,
  "ketakterputusan-aritmetika-robinson": KETAKTERPUTUSAN_ARITMETIKA_ROBINSON_TOPIC,
  "kelengkapan-sigma-satu": KELENGKAPAN_SIGMA_SATU_TOPIC,
  "mengapa-teori-dan-komputabilitas": MENGAPA_TEORI_DAN_KOMPUTABILITAS_TOPIC,
  "aritmetika-robinson-tercacah-lengkap": ARITMETIKA_ROBINSON_TERCACAH_LENGKAP_TOPIC,
  "perluasan-konsisten-omega-aritmetika-robinson": PERLUASAN_KONSISTEN_OMEGA_ARITMETIKA_ROBINSON_TOPIC,
  "perluasan-konsisten-aritmetika-robinson": PERLUASAN_KONSISTEN_ARITMETIKA_ROBINSON_TOPIC,
  "teori-teraksiomakan": TEORI_TERAKSIOMAKAN_TOPIC,
  "teori-lengkap-terputuskan": TEORI_LENGKAP_TERPUTUSKAN_TOPIC,
  "aritmetika-robinson-tanpa-perluasan-lengkap": ARITMETIKA_ROBINSON_TANPA_PERLUASAN_LENGKAP_TOPIC,
  "ketakterpisahan-terhitung": KETAKTERPISAHAN_TERHITUNG_TOPIC,
  "teori-konsisten-dengan-aritmetika-robinson": TEORI_KONSISTEN_DENGAN_ARITMETIKA_ROBINSON_TOPIC,
  "teori-penafsir-aritmetika-robinson": TEORI_PENAFSIR_ARITMETIKA_ROBINSON_TOPIC,
  "mengapa-ketaklengkapan-keterbuktian": MENGAPA_KETAKLENGKAPAN_KETERBUKTIAN_TOPIC,
  "lema-titik-tetap": LEMA_TITIK_TETAP_TOPIC,
  "teorema-ketaklengkapan-pertama": TEOREMA_KETAKLENGKAPAN_PERTAMA_TOPIC,
  "teorema-rosser": TEOREMA_ROSSER_TOPIC,
  "makalah-asli-godel": MAKALAH_ASLI_GODEL_TOPIC,
  "syarat-keterturunan-aritmetika-peano": SYARAT_KETERTURUNAN_ARITMETIKA_PEANO_TOPIC,
  "teorema-ketaklengkapan-kedua": TEOREMA_KETAKLENGKAPAN_KEDUA_TOPIC,
  "teorema-lob": TEOREMA_LOB_TOPIC,
  "ketakterdefinisian-kebenaran": KETAKTERDEFINISIAN_KEBENARAN_TOPIC,
};
