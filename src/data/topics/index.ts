import type { TopicContent } from "@/data/topic-schema";
import { EKSTENSIONALITAS_TOPIC } from "./ekstensionalitas";
import { HIMPUNAN_BAGIAN_TOPIC } from "./himpunan-bagian";
import { HIMPUNAN_PENTING_TOPIC } from "./himpunan-penting";
import { GABUNGAN_DAN_IRISAN_TOPIC } from "./gabungan-dan-irisan";
import { PASANGAN_DAN_PRODUK_TOPIC } from "./pasangan-dan-produk";
import { PARADOKS_RUSSELL_TOPIC } from "./paradoks-russell";
import { RELASI_SEBAGAI_HIMPUNAN_TOPIC } from "./relasi-sebagai-himpunan";
import { RENUNGAN_RELASI_TOPIC } from "./renungan-relasi";
import { SIFAT_KHUSUS_RELASI_TOPIC } from "./sifat-khusus-relasi";
import { RELASI_EKUIVALENSI_TOPIC } from "./relasi-ekuivalensi";
import { URUTAN_TOPIC } from "./urutan";
import { GRAF_TOPIC } from "./graf";
import { POHON_TOPIC } from "./pohon";
import { OPERASI_RELASI_TOPIC } from "./operasi-relasi";
import { DASAR_FUNGSI_TOPIC } from "./dasar-fungsi";
import { JENIS_FUNGSI_TOPIC } from "./jenis-fungsi";
import { FUNGSI_SEBAGAI_RELASI_TOPIC } from "./fungsi-sebagai-relasi";
import { INVERS_FUNGSI_TOPIC } from "./invers-fungsi";
import { KOMPOSISI_FUNGSI_TOPIC } from "./komposisi-fungsi";
import { FUNGSI_PARSIAL_TOPIC } from "./fungsi-parsial";
import { HIMPUNAN_TERBILANG_TOPIC } from "./himpunan-terbilang";
import { ZIG_ZAG_CANTOR_TOPIC } from "./zig-zag-cantor";
import { FUNGSI_PEMASANGAN_TOPIC } from "./fungsi-pemasangan";
import { PEMASANGAN_ALTERNATIF_TOPIC } from "./pemasangan-alternatif";
import { HIMPUNAN_TAK_TERBILANG_TOPIC } from "./himpunan-tak-terbilang";
import { REDUKSI_TOPIC } from "./reduksi";
import { TEOREMA_CANTOR_TOPIC } from "./teorema-cantor";
import { SAMA_BANYAK_TOPIC } from "./sama-banyak";
import { SCHRODER_BERNSTEIN_TOPIC } from "./schroder-bernstein";
import { BILANGAN_BULAT_TOPIC } from "./bilangan-bulat";
import { BILANGAN_RASIONAL_TOPIC } from "./bilangan-rasional";
import { GARIS_REAL_TOPIC } from "./garis-real";
import { POTONGAN_DEDEKIND_TOPIC } from "./potongan-dedekind";
import { BARISAN_CAUCHY_TOPIC } from "./barisan-cauchy";
import { RENUNGAN_ARITMETISASI_TOPIC } from "./renungan-aritmetisasi";
import { GELANGGANG_DAN_MEDAN_TOPIC } from "./gelanggang-dan-medan";
import { HOTEL_HILBERT_TOPIC } from "./hotel-hilbert";
import { ALJABAR_DEDEKIND_TOPIC } from "./aljabar-dedekind";
import { INDUKSI_DEDEKIND_TOPIC } from "./induksi-dedekind";
import { BUKTI_DEDEKIND_TOPIC } from "./bukti-dedekind";
import { BUKTI_SCHRODER_BERNSTEIN_TOPIC } from "./bukti-schroder-bernstein";
import { BAHASA_PROPOSISI_TOPIC } from "./bahasa-proposisi";
import { FORMULA_PROPOSISI_TOPIC } from "./formula-proposisi";
import { PRASYARAT_FORMULA_TOPIC } from "./prasyarat-formula";
import { BARISAN_PEMBENTUKAN_TOPIC } from "./barisan-pembentukan";
import { VALUASI_DAN_KETERPENUHAN_TOPIC } from "./valuasi-dan-keterpenuhan";
import { GAGASAN_SEMANTIK_TOPIC } from "./gagasan-semantik";
import { MENGAPA_DERIVASI_TOPIC } from "./mengapa-derivasi";
import { SEKILAS_KALKULUS_SEKUEN_TOPIC } from "./sekilas-kalkulus-sekuen";
import { SEKILAS_DEDUKSI_ALAMI_TOPIC } from "./sekilas-deduksi-alami";
import { SEKILAS_TABLO_TOPIC } from "./sekilas-tablo";
import { SEKILAS_DERIVASI_AKSIOMATIK_TOPIC } from "./sekilas-derivasi-aksiomatik";
import { ATURAN_DAN_DERIVASI_SEKUEN_TOPIC } from "./aturan-dan-derivasi-sekuen";
import { ATURAN_PERAKIT_SEKUEN_TOPIC } from "./aturan-perakit-sekuen";
import { ATURAN_STRUKTURAL_SEKUEN_TOPIC } from "./aturan-struktural-sekuen";
import { DERIVASI_SEKUEN_TOPIC } from "./derivasi-sekuen";
import { CONTOH_DERIVASI_SEKUEN_TOPIC } from "./contoh-derivasi-sekuen";
import { GAGASAN_TEORI_BUKTI_SEKUEN_TOPIC } from "./gagasan-teori-bukti-sekuen";
import { KETERTURUNAN_DAN_KONSISTENSI_SEKUEN_TOPIC } from "./keterturunan-dan-konsistensi-sekuen";
import { KETERTURUNAN_DAN_PERAKIT_SEKUEN_TOPIC } from "./keterturunan-dan-perakit-sekuen";
import { KESEHATAN_SEKUEN_TOPIC } from "./kesehatan-sekuen";
import { ATURAN_DAN_DERIVASI_DEDUKSI_ALAMI_TOPIC } from "./aturan-dan-derivasi-deduksi-alami";
import { ATURAN_PERAKIT_DEDUKSI_ALAMI_TOPIC } from "./aturan-perakit-deduksi-alami";
import { DERIVASI_DEDUKSI_ALAMI_TOPIC } from "./derivasi-deduksi-alami";
import { CONTOH_DERIVASI_DEDUKSI_ALAMI_TOPIC } from "./contoh-derivasi-deduksi-alami";
import { GAGASAN_TEORI_BUKTI_DEDUKSI_ALAMI_TOPIC } from "./gagasan-teori-bukti-deduksi-alami";
import { KETERTURUNAN_DAN_KONSISTENSI_DEDUKSI_ALAMI_TOPIC } from "./keterturunan-dan-konsistensi-deduksi-alami";
import { KETERTURUNAN_DAN_PERAKIT_DEDUKSI_ALAMI_TOPIC } from "./keterturunan-dan-perakit-deduksi-alami";
import { KESEHATAN_DEDUKSI_ALAMI_TOPIC } from "./kesehatan-deduksi-alami";

export const PILOT_TOPICS: Record<string, TopicContent> = {
  ekstensionalitas: EKSTENSIONALITAS_TOPIC,
  "himpunan-bagian": HIMPUNAN_BAGIAN_TOPIC,
  "himpunan-penting": HIMPUNAN_PENTING_TOPIC,
  "gabungan-dan-irisan": GABUNGAN_DAN_IRISAN_TOPIC,
  "pasangan-dan-produk": PASANGAN_DAN_PRODUK_TOPIC,
  "paradoks-russell": PARADOKS_RUSSELL_TOPIC,
  "relasi-sebagai-himpunan": RELASI_SEBAGAI_HIMPUNAN_TOPIC,
  "renungan-relasi": RENUNGAN_RELASI_TOPIC,
  "sifat-khusus-relasi": SIFAT_KHUSUS_RELASI_TOPIC,
  "relasi-ekuivalensi": RELASI_EKUIVALENSI_TOPIC,
  urutan: URUTAN_TOPIC,
  graf: GRAF_TOPIC,
  pohon: POHON_TOPIC,
  "operasi-relasi": OPERASI_RELASI_TOPIC,
  "dasar-fungsi": DASAR_FUNGSI_TOPIC,
  "jenis-fungsi": JENIS_FUNGSI_TOPIC,
  "fungsi-sebagai-relasi": FUNGSI_SEBAGAI_RELASI_TOPIC,
  "invers-fungsi": INVERS_FUNGSI_TOPIC,
  "komposisi-fungsi": KOMPOSISI_FUNGSI_TOPIC,
  "fungsi-parsial": FUNGSI_PARSIAL_TOPIC,
  "himpunan-terbilang": HIMPUNAN_TERBILANG_TOPIC,
  "zig-zag-cantor": ZIG_ZAG_CANTOR_TOPIC,
  "fungsi-pemasangan": FUNGSI_PEMASANGAN_TOPIC,
  "pemasangan-alternatif": PEMASANGAN_ALTERNATIF_TOPIC,
  "himpunan-tak-terbilang": HIMPUNAN_TAK_TERBILANG_TOPIC,
  reduksi: REDUKSI_TOPIC,
  "teorema-cantor": TEOREMA_CANTOR_TOPIC,
  "sama-banyak": SAMA_BANYAK_TOPIC,
  "schroder-bernstein": SCHRODER_BERNSTEIN_TOPIC,
  "bilangan-bulat": BILANGAN_BULAT_TOPIC,
  "bilangan-rasional": BILANGAN_RASIONAL_TOPIC,
  "garis-real": GARIS_REAL_TOPIC,
  "potongan-dedekind": POTONGAN_DEDEKIND_TOPIC,
  "barisan-cauchy": BARISAN_CAUCHY_TOPIC,
  "renungan-aritmetisasi": RENUNGAN_ARITMETISASI_TOPIC,
  "gelanggang-dan-medan": GELANGGANG_DAN_MEDAN_TOPIC,
  "hotel-hilbert": HOTEL_HILBERT_TOPIC,
  "aljabar-dedekind": ALJABAR_DEDEKIND_TOPIC,
  "induksi-dedekind": INDUKSI_DEDEKIND_TOPIC,
  "bukti-dedekind": BUKTI_DEDEKIND_TOPIC,
  "bukti-schroder-bernstein": BUKTI_SCHRODER_BERNSTEIN_TOPIC,
  "bahasa-proposisi": BAHASA_PROPOSISI_TOPIC,
  "formula-proposisi": FORMULA_PROPOSISI_TOPIC,
  "prasyarat-formula": PRASYARAT_FORMULA_TOPIC,
  "barisan-pembentukan": BARISAN_PEMBENTUKAN_TOPIC,
  "valuasi-dan-keterpenuhan": VALUASI_DAN_KETERPENUHAN_TOPIC,
  "gagasan-semantik": GAGASAN_SEMANTIK_TOPIC,
  "mengapa-derivasi": MENGAPA_DERIVASI_TOPIC,
  "sekilas-kalkulus-sekuen": SEKILAS_KALKULUS_SEKUEN_TOPIC,
  "sekilas-deduksi-alami": SEKILAS_DEDUKSI_ALAMI_TOPIC,
  "sekilas-tablo": SEKILAS_TABLO_TOPIC,
  "sekilas-derivasi-aksiomatik": SEKILAS_DERIVASI_AKSIOMATIK_TOPIC,
  "aturan-dan-derivasi-sekuen": ATURAN_DAN_DERIVASI_SEKUEN_TOPIC,
  "aturan-perakit-sekuen": ATURAN_PERAKIT_SEKUEN_TOPIC,
  "aturan-struktural-sekuen": ATURAN_STRUKTURAL_SEKUEN_TOPIC,
  "derivasi-sekuen": DERIVASI_SEKUEN_TOPIC,
  "contoh-derivasi-sekuen": CONTOH_DERIVASI_SEKUEN_TOPIC,
  "gagasan-teori-bukti-sekuen": GAGASAN_TEORI_BUKTI_SEKUEN_TOPIC,
  "keterturunan-dan-konsistensi-sekuen": KETERTURUNAN_DAN_KONSISTENSI_SEKUEN_TOPIC,
  "keterturunan-dan-perakit-sekuen": KETERTURUNAN_DAN_PERAKIT_SEKUEN_TOPIC,
  "kesehatan-sekuen": KESEHATAN_SEKUEN_TOPIC,
  "aturan-dan-derivasi-deduksi-alami": ATURAN_DAN_DERIVASI_DEDUKSI_ALAMI_TOPIC,
  "aturan-perakit-deduksi-alami": ATURAN_PERAKIT_DEDUKSI_ALAMI_TOPIC,
  "derivasi-deduksi-alami": DERIVASI_DEDUKSI_ALAMI_TOPIC,
  "contoh-derivasi-deduksi-alami": CONTOH_DERIVASI_DEDUKSI_ALAMI_TOPIC,
  "gagasan-teori-bukti-deduksi-alami": GAGASAN_TEORI_BUKTI_DEDUKSI_ALAMI_TOPIC,
  "keterturunan-dan-konsistensi-deduksi-alami": KETERTURUNAN_DAN_KONSISTENSI_DEDUKSI_ALAMI_TOPIC,
  "keterturunan-dan-perakit-deduksi-alami": KETERTURUNAN_DAN_PERAKIT_DEDUKSI_ALAMI_TOPIC,
  "kesehatan-deduksi-alami": KESEHATAN_DEDUKSI_ALAMI_TOPIC,
};

export function getTopicContentBySlug(slug: string): TopicContent | undefined {
  return PILOT_TOPICS[slug];
}
