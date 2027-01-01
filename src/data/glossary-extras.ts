import himpunanExtras from "./glossary-extras/himpunan.json";
import relasiExtras from "./glossary-extras/relasi.json";
import fungsiExtras from "./glossary-extras/fungsi.json";
import ukuranHimpunanExtras from "./glossary-extras/ukuran-himpunan.json";
import aritmetisasiExtras from "./glossary-extras/aritmetisasi.json";
import ketakhinggaanExtras from "./glossary-extras/ketakhinggaan.json";
import sintaksDanSemantikExtras from "./glossary-extras/sintaks-dan-semantik.json";
import sistemDerivasiExtras from "./glossary-extras/sistem-derivasi.json";
import kalkulusSekuenExtras from "./glossary-extras/kalkulus-sekuen.json";
import deduksiAlamiExtras from "./glossary-extras/deduksi-alami.json";
import tabloExtras from "./glossary-extras/tablo.json";
import derivasiAksiomatikExtras from "./glossary-extras/derivasi-aksiomatik.json";
import kelengkapanExtras from "./glossary-extras/kelengkapan.json";
import pengantarOrdePertamaExtras from "./glossary-extras/pengantar-orde-pertama.json";
import sintaksOrdePertamaExtras from "./glossary-extras/sintaks-orde-pertama.json";
import semantikOrdePertamaExtras from "./glossary-extras/semantik-orde-pertama.json";
import teoriDanModelnyaExtras from "./glossary-extras/teori-dan-modelnya.json";
import sistemDerivasiOrdePertamaExtras from "./glossary-extras/sistem-derivasi-orde-pertama.json";
import kalkulusSekuenOrdePertamaExtras from "./glossary-extras/kalkulus-sekuen-orde-pertama.json";
import deduksiAlamiOrdePertamaExtras from "./glossary-extras/deduksi-alami-orde-pertama.json";
import tabloOrdePertamaExtras from "./glossary-extras/tablo-orde-pertama.json";
import derivasiAksiomatikOrdePertamaExtras from "./glossary-extras/derivasi-aksiomatik-orde-pertama.json";
import kelengkapanOrdePertamaExtras from "./glossary-extras/kelengkapan-orde-pertama.json";
import melampauiOrdePertamaExtras from "./glossary-extras/melampaui-orde-pertama.json";
import dasarTeoriModelExtras from "./glossary-extras/dasar-teori-model.json";
import modelAritmetikaExtras from "./glossary-extras/model-aritmetika.json";
import teoremaInterpolasiExtras from "./glossary-extras/teorema-interpolasi.json";
import teoremaLindstromExtras from "./glossary-extras/teorema-lindstrom.json";
import fungsiRekursifExtras from "./glossary-extras/fungsi-rekursif.json";
import teoriKomputabilitasExtras from "./glossary-extras/teori-komputabilitas.json";
import komputasiMesinTuringExtras from "./glossary-extras/komputasi-mesin-turing.json";
import ketakterputusanExtras from "./glossary-extras/ketakterputusan.json";
import pengantarKetaklengkapanExtras from "./glossary-extras/pengantar-ketaklengkapan.json";
import aritmetisasiSintaksExtras from "./glossary-extras/aritmetisasi-sintaks.json";
import keterwakilanDalamAritmetikaRobinsonExtras from "./glossary-extras/keterwakilan-dalam-aritmetika-robinson.json";
import teoriDanKomputabilitasExtras from "./glossary-extras/teori-dan-komputabilitas.json";
import ketaklengkapanDanKeterbuktianExtras from "./glossary-extras/ketaklengkapan-dan-keterbuktian.json";
import sintaksDanSemantikOrdeKeduaExtras from "./glossary-extras/sintaks-dan-semantik-orde-kedua.json";
import metateoriOrdeKeduaExtras from "./glossary-extras/metateori-orde-kedua.json";
import ordeKeduaDanTeoriHimpunanExtras from "./glossary-extras/orde-kedua-dan-teori-himpunan.json";
import pengantarKalkulusLambdaExtras from "./glossary-extras/pengantar-kalkulus-lambda.json";
import sintaksLambdaExtras from "./glossary-extras/sintaks-lambda.json";
import sifatChurchRosserExtras from "./glossary-extras/sifat-church-rosser.json";
import keterdefinisianLambdaExtras from "./glossary-extras/keterdefinisian-lambda.json";
import sintaksDanSemantikBanyakNilaiExtras from "./glossary-extras/sintaks-dan-semantik-banyak-nilai.json";
import logikaTigaNilaiExtras from "./glossary-extras/logika-tiga-nilai.json";
import logikaTakHinggaNilaiExtras from "./glossary-extras/logika-tak-hingga-nilai.json";
import sekuenBanyakNilaiExtras from "./glossary-extras/sekuen-banyak-nilai.json";
import { flatMap, fromPairs, get, toPairs } from "lodash-es";

/** Two more ways into an entry, shown on its own page under their own headings. */
export interface GlossaryExtra {
  /** Something from daily life that behaves like the entry, and where the likeness ends. */
  readonly comparison: string;
  /** A short story set in the archipelago, in which the entry happens. */
  readonly story: string;
}

type ExtraFile = Readonly<Record<string, GlossaryExtra>>;

/** One file per chapter, in the same order as the entries; `tests/unit/lib/glossary-extras.test.ts` checks each entry has both texts. */
const EXTRA_FILES: readonly ExtraFile[] = [
  himpunanExtras,
  relasiExtras,
  fungsiExtras,
  ukuranHimpunanExtras,
  aritmetisasiExtras,
  ketakhinggaanExtras,
  sintaksDanSemantikExtras,
  sistemDerivasiExtras,
  kalkulusSekuenExtras,
  deduksiAlamiExtras,
  tabloExtras,
  derivasiAksiomatikExtras,
  kelengkapanExtras,
  pengantarOrdePertamaExtras,
  sintaksOrdePertamaExtras,
  semantikOrdePertamaExtras,
  teoriDanModelnyaExtras,
  sistemDerivasiOrdePertamaExtras,
  kalkulusSekuenOrdePertamaExtras,
  deduksiAlamiOrdePertamaExtras,
  tabloOrdePertamaExtras,
  derivasiAksiomatikOrdePertamaExtras,
  kelengkapanOrdePertamaExtras,
  melampauiOrdePertamaExtras,
  dasarTeoriModelExtras,
  modelAritmetikaExtras,
  teoremaInterpolasiExtras,
  teoremaLindstromExtras,
  fungsiRekursifExtras,
  teoriKomputabilitasExtras,
  komputasiMesinTuringExtras,
  ketakterputusanExtras,
  pengantarKetaklengkapanExtras,
  aritmetisasiSintaksExtras,
  keterwakilanDalamAritmetikaRobinsonExtras,
  teoriDanKomputabilitasExtras,
  ketaklengkapanDanKeterbuktianExtras,
  sintaksDanSemantikOrdeKeduaExtras,
  metateoriOrdeKeduaExtras,
  ordeKeduaDanTeoriHimpunanExtras,
  pengantarKalkulusLambdaExtras,
  sintaksLambdaExtras,
  sifatChurchRosserExtras,
  keterdefinisianLambdaExtras,
  sintaksDanSemantikBanyakNilaiExtras,
  logikaTigaNilaiExtras,
  logikaTakHinggaNilaiExtras,
  sekuenBanyakNilaiExtras,
];

const pairsOf = (extraFile: ExtraFile) => toPairs(extraFile);

/** Every entry's two extra texts, by entry id. */
export const GLOSSARY_EXTRAS: ExtraFile = fromPairs(flatMap(EXTRA_FILES, pairsOf));

/** The two extra texts of one entry, or nothing when it has none yet. */
export const glossaryExtraOf = (id: string): GlossaryExtra | undefined => get(GLOSSARY_EXTRAS, [id]);
