import type { TopicCards } from "./topic-card-types";
import sekilasKalkulusLambda from "./sekilas-kalkulus-lambda.json";
import sekilasSintaksLambda from "./sekilas-sintaks-lambda.json";
import sekilasReduksiLambda from "./sekilas-reduksi-lambda.json";
import sekilasChurchRosser from "./sekilas-church-rosser.json";
import curryingLambda from "./currying-lambda.json";
import sekilasAritmetikaTerdefinisiLambda from "./sekilas-aritmetika-terdefinisi-lambda.json";
import terdefinisiLambdaBerartiTerhitung from "./terdefinisi-lambda-berarti-terhitung.json";
import terhitungBerartiTerdefinisiLambda from "./terhitung-berarti-terdefinisi-lambda.json";
import fungsiDasarTerdefinisiLambda from "./fungsi-dasar-terdefinisi-lambda.json";
import komposisiTerdefinisiLambda from "./komposisi-terdefinisi-lambda.json";
import rekursiPrimitifTerdefinisiLambda from "./rekursi-primitif-terdefinisi-lambda.json";
import kombinatorTitikTetap from "./kombinator-titik-tetap.json";
import minimisasiTerdefinisiLambda from "./minimisasi-terdefinisi-lambda.json";
import termLambda from "./term-lambda.json";
import keterbacaanTunggalLambda from "./keterbacaan-tunggal-lambda.json";
import sintaksSingkatLambda from "./sintaks-singkat-lambda.json";
import variabelBebasLambda from "./variabel-bebas-lambda.json";
import substitusiLambda from "./substitusi-lambda.json";
import konversiAlfa from "./konversi-alfa.json";
import indeksDebruijn from "./indeks-debruijn.json";
import termSebagaiKelasAlfa from "./term-sebagai-kelas-alfa.json";
import reduksiBeta from "./reduksi-beta.json";
import konversiEta from "./konversi-eta.json";
import definisiSifatChurchRosser from "./definisi-sifat-church-rosser.json";
import reduksiBetaParalel from "./reduksi-beta-paralel.json";
import churchRosserReduksiBeta from "./church-rosser-reduksi-beta.json";
import reduksiBetaEtaParalel from "./reduksi-beta-eta-paralel.json";
import churchRosserReduksiBetaEta from "./church-rosser-reduksi-beta-eta.json";
import mengapaKeterdefinisianLambda from "./mengapa-keterdefinisian-lambda.json";
import fungsiAritmetikaTerdefinisiLambda from "./fungsi-aritmetika-terdefinisi-lambda.json";
import pasanganDanPendahuluLambda from "./pasangan-dan-pendahulu-lambda.json";
import nilaiKebenaranDanRelasiLambda from "./nilai-kebenaran-dan-relasi-lambda.json";
import fungsiRekursifPrimitifTerdefinisiLambda from "./fungsi-rekursif-primitif-terdefinisi-lambda.json";
import titikTetapLambda from "./titik-tetap-lambda.json";
import minimisasiLambda from "./minimisasi-lambda.json";
import fungsiRekursifParsialTerdefinisiLambda from "./fungsi-rekursif-parsial-terdefinisi-lambda.json";
import terdefinisiLambdaBerartiRekursif from "./terdefinisi-lambda-berarti-rekursif.json";

/** Contents-page wording for the Kalkulus Lambda sections. */
export const LAMBDA_CALCULUS_TOPIC_CARDS: Record<string, TopicCards> = {
  "sekilas-kalkulus-lambda": sekilasKalkulusLambda,
  "sekilas-sintaks-lambda": sekilasSintaksLambda,
  "sekilas-reduksi-lambda": sekilasReduksiLambda,
  "sekilas-church-rosser": sekilasChurchRosser,
  "currying-lambda": curryingLambda,
  "sekilas-aritmetika-terdefinisi-lambda": sekilasAritmetikaTerdefinisiLambda,
  "terdefinisi-lambda-berarti-terhitung": terdefinisiLambdaBerartiTerhitung,
  "terhitung-berarti-terdefinisi-lambda": terhitungBerartiTerdefinisiLambda,
  "fungsi-dasar-terdefinisi-lambda": fungsiDasarTerdefinisiLambda,
  "komposisi-terdefinisi-lambda": komposisiTerdefinisiLambda,
  "rekursi-primitif-terdefinisi-lambda": rekursiPrimitifTerdefinisiLambda,
  "kombinator-titik-tetap": kombinatorTitikTetap,
  "minimisasi-terdefinisi-lambda": minimisasiTerdefinisiLambda,
  "term-lambda": termLambda,
  "keterbacaan-tunggal-lambda": keterbacaanTunggalLambda,
  "sintaks-singkat-lambda": sintaksSingkatLambda,
  "variabel-bebas-lambda": variabelBebasLambda,
  "substitusi-lambda": substitusiLambda,
  "konversi-alfa": konversiAlfa,
  "indeks-debruijn": indeksDebruijn,
  "term-sebagai-kelas-alfa": termSebagaiKelasAlfa,
  "reduksi-beta": reduksiBeta,
  "konversi-eta": konversiEta,
  "definisi-sifat-church-rosser": definisiSifatChurchRosser,
  "reduksi-beta-paralel": reduksiBetaParalel,
  "church-rosser-reduksi-beta": churchRosserReduksiBeta,
  "reduksi-beta-eta-paralel": reduksiBetaEtaParalel,
  "church-rosser-reduksi-beta-eta": churchRosserReduksiBetaEta,
  "mengapa-keterdefinisian-lambda": mengapaKeterdefinisianLambda,
  "fungsi-aritmetika-terdefinisi-lambda": fungsiAritmetikaTerdefinisiLambda,
  "pasangan-dan-pendahulu-lambda": pasanganDanPendahuluLambda,
  "nilai-kebenaran-dan-relasi-lambda": nilaiKebenaranDanRelasiLambda,
  "fungsi-rekursif-primitif-terdefinisi-lambda": fungsiRekursifPrimitifTerdefinisiLambda,
  "titik-tetap-lambda": titikTetapLambda,
  "minimisasi-lambda": minimisasiLambda,
  "fungsi-rekursif-parsial-terdefinisi-lambda": fungsiRekursifParsialTerdefinisiLambda,
  "terdefinisi-lambda-berarti-rekursif": terdefinisiLambdaBerartiRekursif,
};
