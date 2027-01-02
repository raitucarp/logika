import type { TopicContent } from "@/data/topic-schema";
import { SEKILAS_KALKULUS_LAMBDA_TOPIC } from "./sekilas-kalkulus-lambda";
import { SEKILAS_SINTAKS_LAMBDA_TOPIC } from "./sekilas-sintaks-lambda";
import { SEKILAS_REDUKSI_LAMBDA_TOPIC } from "./sekilas-reduksi-lambda";
import { SEKILAS_CHURCH_ROSSER_TOPIC } from "./sekilas-church-rosser";
import { CURRYING_LAMBDA_TOPIC } from "./currying-lambda";
import { SEKILAS_ARITMETIKA_TERDEFINISI_LAMBDA_TOPIC } from "./sekilas-aritmetika-terdefinisi-lambda";
import { TERDEFINISI_LAMBDA_BERARTI_TERHITUNG_TOPIC } from "./terdefinisi-lambda-berarti-terhitung";
import { TERHITUNG_BERARTI_TERDEFINISI_LAMBDA_TOPIC } from "./terhitung-berarti-terdefinisi-lambda";
import { FUNGSI_DASAR_TERDEFINISI_LAMBDA_TOPIC } from "./fungsi-dasar-terdefinisi-lambda";
import { KOMPOSISI_TERDEFINISI_LAMBDA_TOPIC } from "./komposisi-terdefinisi-lambda";
import { REKURSI_PRIMITIF_TERDEFINISI_LAMBDA_TOPIC } from "./rekursi-primitif-terdefinisi-lambda";
import { KOMBINATOR_TITIK_TETAP_TOPIC } from "./kombinator-titik-tetap";
import { MINIMISASI_TERDEFINISI_LAMBDA_TOPIC } from "./minimisasi-terdefinisi-lambda";
import { TERM_LAMBDA_TOPIC } from "./term-lambda";
import { KETERBACAAN_TUNGGAL_LAMBDA_TOPIC } from "./keterbacaan-tunggal-lambda";
import { SINTAKS_SINGKAT_LAMBDA_TOPIC } from "./sintaks-singkat-lambda";
import { VARIABEL_BEBAS_LAMBDA_TOPIC } from "./variabel-bebas-lambda";
import { SUBSTITUSI_LAMBDA_TOPIC } from "./substitusi-lambda";
import { KONVERSI_ALFA_TOPIC } from "./konversi-alfa";
import { INDEKS_DEBRUIJN_TOPIC } from "./indeks-debruijn";
import { TERM_SEBAGAI_KELAS_ALFA_TOPIC } from "./term-sebagai-kelas-alfa";
import { REDUKSI_BETA_TOPIC } from "./reduksi-beta";
import { KONVERSI_ETA_TOPIC } from "./konversi-eta";
import { DEFINISI_SIFAT_CHURCH_ROSSER_TOPIC } from "./definisi-sifat-church-rosser";
import { REDUKSI_BETA_PARALEL_TOPIC } from "./reduksi-beta-paralel";
import { CHURCH_ROSSER_REDUKSI_BETA_TOPIC } from "./church-rosser-reduksi-beta";
import { REDUKSI_BETA_ETA_PARALEL_TOPIC } from "./reduksi-beta-eta-paralel";
import { CHURCH_ROSSER_REDUKSI_BETA_ETA_TOPIC } from "./church-rosser-reduksi-beta-eta";
import { MENGAPA_KETERDEFINISIAN_LAMBDA_TOPIC } from "./mengapa-keterdefinisian-lambda";
import { FUNGSI_ARITMETIKA_TERDEFINISI_LAMBDA_TOPIC } from "./fungsi-aritmetika-terdefinisi-lambda";
import { PASANGAN_DAN_PENDAHULU_LAMBDA_TOPIC } from "./pasangan-dan-pendahulu-lambda";
import { NILAI_KEBENARAN_DAN_RELASI_LAMBDA_TOPIC } from "./nilai-kebenaran-dan-relasi-lambda";
import { FUNGSI_REKURSIF_PRIMITIF_TERDEFINISI_LAMBDA_TOPIC } from "./fungsi-rekursif-primitif-terdefinisi-lambda";
import { TITIK_TETAP_LAMBDA_TOPIC } from "./titik-tetap-lambda";
import { MINIMISASI_LAMBDA_TOPIC } from "./minimisasi-lambda";
import { FUNGSI_REKURSIF_PARSIAL_TERDEFINISI_LAMBDA_TOPIC } from "./fungsi-rekursif-parsial-terdefinisi-lambda";
import { TERDEFINISI_LAMBDA_BERARTI_REKURSIF_TOPIC } from "./terdefinisi-lambda-berarti-rekursif";

/** Sections of the lambda calculus part, chapter by chapter. */
export const LAMBDA_CALCULUS_TOPICS: Record<string, TopicContent> = {
  "sekilas-kalkulus-lambda": SEKILAS_KALKULUS_LAMBDA_TOPIC,
  "sekilas-sintaks-lambda": SEKILAS_SINTAKS_LAMBDA_TOPIC,
  "sekilas-reduksi-lambda": SEKILAS_REDUKSI_LAMBDA_TOPIC,
  "sekilas-church-rosser": SEKILAS_CHURCH_ROSSER_TOPIC,
  "currying-lambda": CURRYING_LAMBDA_TOPIC,
  "sekilas-aritmetika-terdefinisi-lambda": SEKILAS_ARITMETIKA_TERDEFINISI_LAMBDA_TOPIC,
  "terdefinisi-lambda-berarti-terhitung": TERDEFINISI_LAMBDA_BERARTI_TERHITUNG_TOPIC,
  "terhitung-berarti-terdefinisi-lambda": TERHITUNG_BERARTI_TERDEFINISI_LAMBDA_TOPIC,
  "fungsi-dasar-terdefinisi-lambda": FUNGSI_DASAR_TERDEFINISI_LAMBDA_TOPIC,
  "komposisi-terdefinisi-lambda": KOMPOSISI_TERDEFINISI_LAMBDA_TOPIC,
  "rekursi-primitif-terdefinisi-lambda": REKURSI_PRIMITIF_TERDEFINISI_LAMBDA_TOPIC,
  "kombinator-titik-tetap": KOMBINATOR_TITIK_TETAP_TOPIC,
  "minimisasi-terdefinisi-lambda": MINIMISASI_TERDEFINISI_LAMBDA_TOPIC,
  "term-lambda": TERM_LAMBDA_TOPIC,
  "keterbacaan-tunggal-lambda": KETERBACAAN_TUNGGAL_LAMBDA_TOPIC,
  "sintaks-singkat-lambda": SINTAKS_SINGKAT_LAMBDA_TOPIC,
  "variabel-bebas-lambda": VARIABEL_BEBAS_LAMBDA_TOPIC,
  "substitusi-lambda": SUBSTITUSI_LAMBDA_TOPIC,
  "konversi-alfa": KONVERSI_ALFA_TOPIC,
  "indeks-debruijn": INDEKS_DEBRUIJN_TOPIC,
  "term-sebagai-kelas-alfa": TERM_SEBAGAI_KELAS_ALFA_TOPIC,
  "reduksi-beta": REDUKSI_BETA_TOPIC,
  "konversi-eta": KONVERSI_ETA_TOPIC,
  "definisi-sifat-church-rosser": DEFINISI_SIFAT_CHURCH_ROSSER_TOPIC,
  "reduksi-beta-paralel": REDUKSI_BETA_PARALEL_TOPIC,
  "church-rosser-reduksi-beta": CHURCH_ROSSER_REDUKSI_BETA_TOPIC,
  "reduksi-beta-eta-paralel": REDUKSI_BETA_ETA_PARALEL_TOPIC,
  "church-rosser-reduksi-beta-eta": CHURCH_ROSSER_REDUKSI_BETA_ETA_TOPIC,
  "mengapa-keterdefinisian-lambda": MENGAPA_KETERDEFINISIAN_LAMBDA_TOPIC,
  "fungsi-aritmetika-terdefinisi-lambda": FUNGSI_ARITMETIKA_TERDEFINISI_LAMBDA_TOPIC,
  "pasangan-dan-pendahulu-lambda": PASANGAN_DAN_PENDAHULU_LAMBDA_TOPIC,
  "nilai-kebenaran-dan-relasi-lambda": NILAI_KEBENARAN_DAN_RELASI_LAMBDA_TOPIC,
  "fungsi-rekursif-primitif-terdefinisi-lambda": FUNGSI_REKURSIF_PRIMITIF_TERDEFINISI_LAMBDA_TOPIC,
  "titik-tetap-lambda": TITIK_TETAP_LAMBDA_TOPIC,
  "minimisasi-lambda": MINIMISASI_LAMBDA_TOPIC,
  "fungsi-rekursif-parsial-terdefinisi-lambda": FUNGSI_REKURSIF_PARSIAL_TERDEFINISI_LAMBDA_TOPIC,
  "terdefinisi-lambda-berarti-rekursif": TERDEFINISI_LAMBDA_BERARTI_REKURSIF_TOPIC,
};
