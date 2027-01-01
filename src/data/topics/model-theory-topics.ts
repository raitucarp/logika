import type { TopicContent } from "@/data/topic-schema";
import { REDUK_DAN_EKSPANSI_TOPIC } from "./reduk-dan-ekspansi";
import { SUBSTRUKTUR_TOPIC } from "./substruktur";
import { LUAPAN_TOPIC } from "./luapan";
import { STRUKTUR_ISOMORFIK_TOPIC } from "./struktur-isomorfik";
import { TEORI_SEBUAH_STRUKTUR_TOPIC } from "./teori-sebuah-struktur";
import { ISOMORFISME_PARSIAL_TOPIC } from "./isomorfisme-parsial";
import { URUTAN_LINEAR_PADAT_TOPIC } from "./urutan-linear-padat";
import { MENGAPA_MODEL_ARITMETIKA_TOPIC } from "./mengapa-model-aritmetika";
import { MODEL_STANDAR_ARITMETIKA_TOPIC } from "./model-standar-aritmetika";
import { MODEL_TAK_STANDAR_TOPIC } from "./model-tak-standar";
import { MODEL_ARITMETIKA_ROBINSON_TOPIC } from "./model-aritmetika-robinson";
import { MODEL_ARITMETIKA_PEANO_TOPIC } from "./model-aritmetika-peano";
import { MODEL_TERHITUNG_TOPIC } from "./model-terhitung";
import { MENGAPA_INTERPOLASI_TOPIC } from "./mengapa-interpolasi";
import { PEMISAHAN_KALIMAT_TOPIC } from "./pemisahan-kalimat";
import { TEOREMA_INTERPOLASI_CRAIG_TOPIC } from "./teorema-interpolasi-craig";
import { TEOREMA_KETERDEFINISIAN_TOPIC } from "./teorema-keterdefinisian";
import { MENGAPA_LINDSTROM_TOPIC } from "./mengapa-lindstrom";
import { LOGIKA_ABSTRAK_TOPIC } from "./logika-abstrak";
import { SIFAT_KEKOMPAKAN_DAN_LOWENHEIM_SKOLEM_TOPIC } from "./sifat-kekompakan-dan-lowenheim-skolem";
import { BUKTI_TEOREMA_LINDSTROM_TOPIC } from "./bukti-teorema-lindstrom";

/** Sections of the model theory part, chapter by chapter. */
export const MODEL_THEORY_TOPICS: Record<string, TopicContent> = {
  "reduk-dan-ekspansi": REDUK_DAN_EKSPANSI_TOPIC,
  substruktur: SUBSTRUKTUR_TOPIC,
  luapan: LUAPAN_TOPIC,
  "struktur-isomorfik": STRUKTUR_ISOMORFIK_TOPIC,
  "teori-sebuah-struktur": TEORI_SEBUAH_STRUKTUR_TOPIC,
  "isomorfisme-parsial": ISOMORFISME_PARSIAL_TOPIC,
  "urutan-linear-padat": URUTAN_LINEAR_PADAT_TOPIC,
  "mengapa-model-aritmetika": MENGAPA_MODEL_ARITMETIKA_TOPIC,
  "model-standar-aritmetika": MODEL_STANDAR_ARITMETIKA_TOPIC,
  "model-tak-standar": MODEL_TAK_STANDAR_TOPIC,
  "model-aritmetika-robinson": MODEL_ARITMETIKA_ROBINSON_TOPIC,
  "model-aritmetika-peano": MODEL_ARITMETIKA_PEANO_TOPIC,
  "model-terhitung": MODEL_TERHITUNG_TOPIC,
  "mengapa-interpolasi": MENGAPA_INTERPOLASI_TOPIC,
  "pemisahan-kalimat": PEMISAHAN_KALIMAT_TOPIC,
  "teorema-interpolasi-craig": TEOREMA_INTERPOLASI_CRAIG_TOPIC,
  "teorema-keterdefinisian": TEOREMA_KETERDEFINISIAN_TOPIC,
  "mengapa-lindstrom": MENGAPA_LINDSTROM_TOPIC,
  "logika-abstrak": LOGIKA_ABSTRAK_TOPIC,
  "sifat-kekompakan-dan-lowenheim-skolem": SIFAT_KEKOMPAKAN_DAN_LOWENHEIM_SKOLEM_TOPIC,
  "bukti-teorema-lindstrom": BUKTI_TEOREMA_LINDSTROM_TOPIC,
};
