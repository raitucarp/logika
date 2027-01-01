import type { TopicContent } from "@/data/topic-schema";
import { MENGAPA_FUNGSI_REKURSIF_TOPIC } from "./mengapa-fungsi-rekursif";
import { REKURSI_PRIMITIF_TOPIC } from "./rekursi-primitif";
import { KOMPOSISI_FUNGSI_REKURSIF_TOPIC } from "./komposisi-fungsi-rekursif";
import { FUNGSI_REKURSIF_PRIMITIF_TOPIC } from "./fungsi-rekursif-primitif";
import { NOTASI_REKURSIF_PRIMITIF_TOPIC } from "./notasi-rekursif-primitif";
import { REKURSIF_PRIMITIF_TERHITUNG_TOPIC } from "./rekursif-primitif-terhitung";
import { CONTOH_FUNGSI_REKURSIF_PRIMITIF_TOPIC } from "./contoh-fungsi-rekursif-primitif";
import { RELASI_REKURSIF_PRIMITIF_TOPIC } from "./relasi-rekursif-primitif";
import { MINIMISASI_TERBATAS_TOPIC } from "./minimisasi-terbatas";
import { BILANGAN_PRIMA_REKURSIF_TOPIC } from "./bilangan-prima-rekursif";
import { BARISAN_REKURSIF_TOPIC } from "./barisan-rekursif";
import { POHON_REKURSIF_TOPIC } from "./pohon-rekursif";
import { REKURSI_LAINNYA_TOPIC } from "./rekursi-lainnya";
import { FUNGSI_TAK_REKURSIF_PRIMITIF_TOPIC } from "./fungsi-tak-rekursif-primitif";
import { FUNGSI_REKURSIF_PARSIAL_TOPIC } from "./fungsi-rekursif-parsial";
import { BENTUK_NORMAL_FUNGSI_REKURSIF_TOPIC } from "./bentuk-normal-fungsi-rekursif";
import { MASALAH_PENGHENTIAN_REKURSIF_TOPIC } from "./masalah-penghentian-rekursif";
import { FUNGSI_REKURSIF_UMUM_TOPIC } from "./fungsi-rekursif-umum";
import { MENGAPA_TEORI_KOMPUTABILITAS_TOPIC } from "./mengapa-teori-komputabilitas";
import { MENYANDIKAN_KOMPUTASI_TOPIC } from "./menyandikan-komputasi";
import { TEOREMA_BENTUK_NORMAL_TOPIC } from "./teorema-bentuk-normal";
import { TEOREMA_PARAMETERISASI_TOPIC } from "./teorema-parameterisasi";
import { FUNGSI_TERHITUNG_PARSIAL_UNIVERSAL_TOPIC } from "./fungsi-terhitung-parsial-universal";
import { TIADA_FUNGSI_TERHITUNG_UNIVERSAL_TOPIC } from "./tiada-fungsi-terhitung-universal";
import { MASALAH_PENGHENTIAN_TOPIC } from "./masalah-penghentian";
import { PERBANDINGAN_PARADOKS_RUSSELL_TOPIC } from "./perbandingan-paradoks-russell";
import { HIMPUNAN_TERHITUNG_TOPIC } from "./himpunan-terhitung";
import { HIMPUNAN_TERCACAH_TERHITUNG_TOPIC } from "./himpunan-tercacah-terhitung";
import { DEFINISI_SETARA_HIMPUNAN_TERCACAH_TOPIC } from "./definisi-setara-himpunan-tercacah";
import { HIMPUNAN_TAK_TERHITUNG_TOPIC } from "./himpunan-tak-terhitung";
import { KETERTUTUPAN_GABUNGAN_DAN_IRISAN_TOPIC } from "./ketertutupan-gabungan-dan-irisan";
import { TAK_TERTUTUP_TERHADAP_KOMPLEMEN_TOPIC } from "./tak-tertutup-terhadap-komplemen";
import { KETEREDUKSIAN_TOPIC } from "./ketereduksian";
import { SIFAT_KETEREDUKSIAN_TOPIC } from "./sifat-ketereduksian";
import { HIMPUNAN_TERCACAH_LENGKAP_TOPIC } from "./himpunan-tercacah-lengkap";
import { CONTOH_KETEREDUKSIAN_TOPIC } from "./contoh-ketereduksian";
import { TOTALITAS_TAK_TERPUTUSKAN_TOPIC } from "./totalitas-tak-terputuskan";
import { TEOREMA_RICE_TOPIC } from "./teorema-rice";
import { TEOREMA_TITIK_TETAP_TOPIC } from "./teorema-titik-tetap";
import { MENERAPKAN_TEOREMA_TITIK_TETAP_TOPIC } from "./menerapkan-teorema-titik-tetap";
import { FUNGSI_YANG_MERUJUK_DIRI_TOPIC } from "./fungsi-yang-merujuk-diri";

/** Sections of the computability part, chapter by chapter. */
export const COMPUTABILITY_TOPICS: Record<string, TopicContent> = {
  "mengapa-fungsi-rekursif": MENGAPA_FUNGSI_REKURSIF_TOPIC,
  "rekursi-primitif": REKURSI_PRIMITIF_TOPIC,
  "komposisi-fungsi-rekursif": KOMPOSISI_FUNGSI_REKURSIF_TOPIC,
  "fungsi-rekursif-primitif": FUNGSI_REKURSIF_PRIMITIF_TOPIC,
  "notasi-rekursif-primitif": NOTASI_REKURSIF_PRIMITIF_TOPIC,
  "rekursif-primitif-terhitung": REKURSIF_PRIMITIF_TERHITUNG_TOPIC,
  "contoh-fungsi-rekursif-primitif": CONTOH_FUNGSI_REKURSIF_PRIMITIF_TOPIC,
  "relasi-rekursif-primitif": RELASI_REKURSIF_PRIMITIF_TOPIC,
  "minimisasi-terbatas": MINIMISASI_TERBATAS_TOPIC,
  "bilangan-prima-rekursif": BILANGAN_PRIMA_REKURSIF_TOPIC,
  "barisan-rekursif": BARISAN_REKURSIF_TOPIC,
  "pohon-rekursif": POHON_REKURSIF_TOPIC,
  "rekursi-lainnya": REKURSI_LAINNYA_TOPIC,
  "fungsi-tak-rekursif-primitif": FUNGSI_TAK_REKURSIF_PRIMITIF_TOPIC,
  "fungsi-rekursif-parsial": FUNGSI_REKURSIF_PARSIAL_TOPIC,
  "bentuk-normal-fungsi-rekursif": BENTUK_NORMAL_FUNGSI_REKURSIF_TOPIC,
  "masalah-penghentian-rekursif": MASALAH_PENGHENTIAN_REKURSIF_TOPIC,
  "fungsi-rekursif-umum": FUNGSI_REKURSIF_UMUM_TOPIC,
  "mengapa-teori-komputabilitas": MENGAPA_TEORI_KOMPUTABILITAS_TOPIC,
  "menyandikan-komputasi": MENYANDIKAN_KOMPUTASI_TOPIC,
  "teorema-bentuk-normal": TEOREMA_BENTUK_NORMAL_TOPIC,
  "teorema-parameterisasi": TEOREMA_PARAMETERISASI_TOPIC,
  "fungsi-terhitung-parsial-universal": FUNGSI_TERHITUNG_PARSIAL_UNIVERSAL_TOPIC,
  "tiada-fungsi-terhitung-universal": TIADA_FUNGSI_TERHITUNG_UNIVERSAL_TOPIC,
  "masalah-penghentian": MASALAH_PENGHENTIAN_TOPIC,
  "perbandingan-paradoks-russell": PERBANDINGAN_PARADOKS_RUSSELL_TOPIC,
  "himpunan-terhitung": HIMPUNAN_TERHITUNG_TOPIC,
  "himpunan-tercacah-terhitung": HIMPUNAN_TERCACAH_TERHITUNG_TOPIC,
  "definisi-setara-himpunan-tercacah": DEFINISI_SETARA_HIMPUNAN_TERCACAH_TOPIC,
  "himpunan-tak-terhitung": HIMPUNAN_TAK_TERHITUNG_TOPIC,
  "ketertutupan-gabungan-dan-irisan": KETERTUTUPAN_GABUNGAN_DAN_IRISAN_TOPIC,
  "tak-tertutup-terhadap-komplemen": TAK_TERTUTUP_TERHADAP_KOMPLEMEN_TOPIC,
  ketereduksian: KETEREDUKSIAN_TOPIC,
  "sifat-ketereduksian": SIFAT_KETEREDUKSIAN_TOPIC,
  "himpunan-tercacah-lengkap": HIMPUNAN_TERCACAH_LENGKAP_TOPIC,
  "contoh-ketereduksian": CONTOH_KETEREDUKSIAN_TOPIC,
  "totalitas-tak-terputuskan": TOTALITAS_TAK_TERPUTUSKAN_TOPIC,
  "teorema-rice": TEOREMA_RICE_TOPIC,
  "teorema-titik-tetap": TEOREMA_TITIK_TETAP_TOPIC,
  "menerapkan-teorema-titik-tetap": MENERAPKAN_TEOREMA_TITIK_TETAP_TOPIC,
  "fungsi-yang-merujuk-diri": FUNGSI_YANG_MERUJUK_DIRI_TOPIC,
};
