import type { TopicContent } from "@/data/topic-schema";
import { MENGAPA_MESIN_TURING_TOPIC } from "./mengapa-mesin-turing";
import { MENGGAMBARKAN_MESIN_TURING_TOPIC } from "./menggambarkan-mesin-turing";
import { DEFINISI_MESIN_TURING_TOPIC } from "./definisi-mesin-turing";
import { KONFIGURASI_DAN_KOMPUTASI_TOPIC } from "./konfigurasi-dan-komputasi";
import { BILANGAN_UNAR_TOPIC } from "./bilangan-unar";
import { KEADAAN_BERHENTI_TOPIC } from "./keadaan-berhenti";
import { MESIN_BERDISIPLIN_TOPIC } from "./mesin-berdisiplin";
import { MENGGABUNGKAN_MESIN_TURING_TOPIC } from "./menggabungkan-mesin-turing";
import { VARIAN_MESIN_TURING_TOPIC } from "./varian-mesin-turing";
import { TESIS_CHURCH_TURING_TOPIC } from "./tesis-church-turing";
import { MENGAPA_KETAKTERPUTUSAN_TOPIC } from "./mengapa-ketakterputusan";
import { MENCACAH_MESIN_TURING_TOPIC } from "./mencacah-mesin-turing";
import { MESIN_TURING_UNIVERSAL_TOPIC } from "./mesin-turing-universal";
import { MASALAH_PENGHENTIAN_MESIN_TURING_TOPIC } from "./masalah-penghentian-mesin-turing";
import { MASALAH_KEPUTUSAN_TOPIC } from "./masalah-keputusan";
import { MESIN_TURING_DALAM_KALIMAT_TOPIC } from "./mesin-turing-dalam-kalimat";
import { VERIFIKASI_REPRESENTASI_TOPIC } from "./verifikasi-representasi";
import { MASALAH_KEPUTUSAN_TAK_TERPECAHKAN_TOPIC } from "./masalah-keputusan-tak-terpecahkan";
import { TEOREMA_TRAKHTENBROT_TOPIC } from "./teorema-trakhtenbrot";

/** Sections of the Turing machine part, chapter by chapter. */
export const TURING_MACHINE_TOPICS: Record<string, TopicContent> = {
  "mengapa-mesin-turing": MENGAPA_MESIN_TURING_TOPIC,
  "menggambarkan-mesin-turing": MENGGAMBARKAN_MESIN_TURING_TOPIC,
  "definisi-mesin-turing": DEFINISI_MESIN_TURING_TOPIC,
  "konfigurasi-dan-komputasi": KONFIGURASI_DAN_KOMPUTASI_TOPIC,
  "bilangan-unar": BILANGAN_UNAR_TOPIC,
  "keadaan-berhenti": KEADAAN_BERHENTI_TOPIC,
  "mesin-berdisiplin": MESIN_BERDISIPLIN_TOPIC,
  "menggabungkan-mesin-turing": MENGGABUNGKAN_MESIN_TURING_TOPIC,
  "varian-mesin-turing": VARIAN_MESIN_TURING_TOPIC,
  "tesis-church-turing": TESIS_CHURCH_TURING_TOPIC,
  "mengapa-ketakterputusan": MENGAPA_KETAKTERPUTUSAN_TOPIC,
  "mencacah-mesin-turing": MENCACAH_MESIN_TURING_TOPIC,
  "mesin-turing-universal": MESIN_TURING_UNIVERSAL_TOPIC,
  "masalah-penghentian-mesin-turing": MASALAH_PENGHENTIAN_MESIN_TURING_TOPIC,
  "masalah-keputusan": MASALAH_KEPUTUSAN_TOPIC,
  "mesin-turing-dalam-kalimat": MESIN_TURING_DALAM_KALIMAT_TOPIC,
  "verifikasi-representasi": VERIFIKASI_REPRESENTASI_TOPIC,
  "masalah-keputusan-tak-terpecahkan": MASALAH_KEPUTUSAN_TAK_TERPECAHKAN_TOPIC,
  "teorema-trakhtenbrot": TEOREMA_TRAKHTENBROT_TOPIC,
};
