import himpunanEntries from "./glossary/himpunan.json";
import relasiEntries from "./glossary/relasi.json";
import fungsiEntries from "./glossary/fungsi.json";
import ukuranHimpunanEntries from "./glossary/ukuran-himpunan.json";
import aritmetisasiEntries from "./glossary/aritmetisasi.json";
import ketakhinggaanEntries from "./glossary/ketakhinggaan.json";
import sintaksDanSemantikEntries from "./glossary/sintaks-dan-semantik.json";
import sistemDerivasiEntries from "./glossary/sistem-derivasi.json";
import kalkulusSekuenEntries from "./glossary/kalkulus-sekuen.json";
import deduksiAlamiEntries from "./glossary/deduksi-alami.json";
import tabloEntries from "./glossary/tablo.json";
import derivasiAksiomatikEntries from "./glossary/derivasi-aksiomatik.json";
import kelengkapanEntries from "./glossary/kelengkapan.json";
import pengantarOrdePertamaEntries from "./glossary/pengantar-orde-pertama.json";
import sintaksOrdePertamaEntries from "./glossary/sintaks-orde-pertama.json";
import semantikOrdePertamaEntries from "./glossary/semantik-orde-pertama.json";
import teoriDanModelnyaEntries from "./glossary/teori-dan-modelnya.json";
import sistemDerivasiOrdePertamaEntries from "./glossary/sistem-derivasi-orde-pertama.json";
import kalkulusSekuenOrdePertamaEntries from "./glossary/kalkulus-sekuen-orde-pertama.json";
import deduksiAlamiOrdePertamaEntries from "./glossary/deduksi-alami-orde-pertama.json";
import tabloOrdePertamaEntries from "./glossary/tablo-orde-pertama.json";
import derivasiAksiomatikOrdePertamaEntries from "./glossary/derivasi-aksiomatik-orde-pertama.json";
import kelengkapanOrdePertamaEntries from "./glossary/kelengkapan-orde-pertama.json";
import melampauiOrdePertamaEntries from "./glossary/melampaui-orde-pertama.json";
import dasarTeoriModelEntries from "./glossary/dasar-teori-model.json";
import modelAritmetikaEntries from "./glossary/model-aritmetika.json";
import teoremaInterpolasiEntries from "./glossary/teorema-interpolasi.json";
import teoremaLindstromEntries from "./glossary/teorema-lindstrom.json";
import fungsiRekursifEntries from "./glossary/fungsi-rekursif.json";
import teoriKomputabilitasEntries from "./glossary/teori-komputabilitas.json";
import komputasiMesinTuringEntries from "./glossary/komputasi-mesin-turing.json";
import ketakterputusanEntries from "./glossary/ketakterputusan.json";
import pengantarKetaklengkapanEntries from "./glossary/pengantar-ketaklengkapan.json";
import aritmetisasiSintaksEntries from "./glossary/aritmetisasi-sintaks.json";
import keterwakilanDalamAritmetikaRobinsonEntries from "./glossary/keterwakilan-dalam-aritmetika-robinson.json";
import teoriDanKomputabilitasEntries from "./glossary/teori-dan-komputabilitas.json";
import ketaklengkapanDanKeterbuktianEntries from "./glossary/ketaklengkapan-dan-keterbuktian.json";
import sintaksDanSemantikOrdeKeduaEntries from "./glossary/sintaks-dan-semantik-orde-kedua.json";
import metateoriOrdeKeduaEntries from "./glossary/metateori-orde-kedua.json";
import ordeKeduaDanTeoriHimpunanEntries from "./glossary/orde-kedua-dan-teori-himpunan.json";
import pengantarKalkulusLambdaEntries from "./glossary/pengantar-kalkulus-lambda.json";
import sintaksLambdaEntries from "./glossary/sintaks-lambda.json";
import sifatChurchRosserEntries from "./glossary/sifat-church-rosser.json";
import keterdefinisianLambdaEntries from "./glossary/keterdefinisian-lambda.json";
import sintaksDanSemantikBanyakNilaiEntries from "./glossary/sintaks-dan-semantik-banyak-nilai.json";
import logikaTigaNilaiEntries from "./glossary/logika-tiga-nilai.json";
import logikaTakHinggaNilaiEntries from "./glossary/logika-tak-hingga-nilai.json";
import sekuenBanyakNilaiEntries from "./glossary/sekuen-banyak-nilai.json";

interface EntryBasics {
  /** Also the entry's anchor on the glossary page. */
  readonly id: string;
  /** Slug of the topic that introduces it. */
  readonly topic: string;
  readonly name: string;
  /** Plain words, with inline math between dollar signs. */
  readonly meaning: string;
  readonly english: string;
}

export interface SymbolEntry extends EntryBasics {
  readonly kind: "simbol";
  readonly tex: string;
  /** How the symbol is read aloud. */
  readonly reading: string;
}

export interface TermEntry extends EntryBasics {
  readonly kind: "istilah";
}

export type GlossaryEntry = SymbolEntry | TermEntry;

/*
 * JSON imports widen `kind` to a plain string, so the files are given their declared shape here once;
 * `tests/unit/lib/glossary.test.ts` checks every entry against it.
 */
const ENTRY_FILES = [
  himpunanEntries,
  relasiEntries,
  fungsiEntries,
  ukuranHimpunanEntries,
  aritmetisasiEntries,
  ketakhinggaanEntries,
  sintaksDanSemantikEntries,
  sistemDerivasiEntries,
  kalkulusSekuenEntries,
  deduksiAlamiEntries,
  tabloEntries,
  derivasiAksiomatikEntries,
  kelengkapanEntries,
  pengantarOrdePertamaEntries,
  sintaksOrdePertamaEntries,
  semantikOrdePertamaEntries,
  teoriDanModelnyaEntries,
  sistemDerivasiOrdePertamaEntries,
  kalkulusSekuenOrdePertamaEntries,
  deduksiAlamiOrdePertamaEntries,
  tabloOrdePertamaEntries,
  derivasiAksiomatikOrdePertamaEntries,
  kelengkapanOrdePertamaEntries,
  melampauiOrdePertamaEntries,
  dasarTeoriModelEntries,
  modelAritmetikaEntries,
  teoremaInterpolasiEntries,
  teoremaLindstromEntries,
  fungsiRekursifEntries,
  teoriKomputabilitasEntries,
  komputasiMesinTuringEntries,
  ketakterputusanEntries,
  pengantarKetaklengkapanEntries,
  aritmetisasiSintaksEntries,
  keterwakilanDalamAritmetikaRobinsonEntries,
  teoriDanKomputabilitasEntries,
  ketaklengkapanDanKeterbuktianEntries,
  sintaksDanSemantikOrdeKeduaEntries,
  metateoriOrdeKeduaEntries,
  ordeKeduaDanTeoriHimpunanEntries,
  pengantarKalkulusLambdaEntries,
  sintaksLambdaEntries,
  sifatChurchRosserEntries,
  keterdefinisianLambdaEntries,
  sintaksDanSemantikBanyakNilaiEntries,
  logikaTigaNilaiEntries,
  logikaTakHinggaNilaiEntries,
  sekuenBanyakNilaiEntries,
];

/** Every symbol and term, in the order the topics introduce them. */
export const GLOSSARY_ENTRIES: readonly GlossaryEntry[] = ENTRY_FILES.flat() as GlossaryEntry[];
