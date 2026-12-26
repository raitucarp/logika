import type { FormatSlug } from "@/data/catalog/types";
import ekstensionalitas from "./ekstensionalitas.json";
import himpunanBagian from "./himpunan-bagian.json";
import himpunanPenting from "./himpunan-penting.json";
import gabunganDanIrisan from "./gabungan-dan-irisan.json";
import pasanganDanProduk from "./pasangan-dan-produk.json";
import paradoksRussell from "./paradoks-russell.json";
import relasiSebagaiHimpunan from "./relasi-sebagai-himpunan.json";
import renunganRelasi from "./renungan-relasi.json";
import sifatKhususRelasi from "./sifat-khusus-relasi.json";
import relasiEkuivalensi from "./relasi-ekuivalensi.json";
import urutan from "./urutan.json";
import graf from "./graf.json";
import pohon from "./pohon.json";
import operasiRelasi from "./operasi-relasi.json";
import dasarFungsi from "./dasar-fungsi.json";
import jenisFungsi from "./jenis-fungsi.json";
import fungsiSebagaiRelasi from "./fungsi-sebagai-relasi.json";
import inversFungsi from "./invers-fungsi.json";
import komposisiFungsi from "./komposisi-fungsi.json";
import fungsiParsial from "./fungsi-parsial.json";
import himpunanTerbilang from "./himpunan-terbilang.json";
import zigZagCantor from "./zig-zag-cantor.json";
import fungsiPemasangan from "./fungsi-pemasangan.json";
import pemasanganAlternatif from "./pemasangan-alternatif.json";
import himpunanTakTerbilang from "./himpunan-tak-terbilang.json";
import reduksi from "./reduksi.json";
import teoremaCantor from "./teorema-cantor.json";
import samaBanyak from "./sama-banyak.json";
import schroderBernstein from "./schroder-bernstein.json";
import bilanganBulat from "./bilangan-bulat.json";
import bilanganRasional from "./bilangan-rasional.json";
import garisReal from "./garis-real.json";
import potonganDedekind from "./potongan-dedekind.json";
import barisanCauchy from "./barisan-cauchy.json";
import renunganAritmetisasi from "./renungan-aritmetisasi.json";
import hotelHilbert from "./hotel-hilbert.json";
import aljabarDedekind from "./aljabar-dedekind.json";
import induksiDedekind from "./induksi-dedekind.json";
import buktiDedekind from "./bukti-dedekind.json";
import buktiSchroderBernstein from "./bukti-schroder-bernstein.json";
import gelanggangDanMedan from "./gelanggang-dan-medan.json";
import bahasaProposisi from "./bahasa-proposisi.json";
import formulaProposisi from "./formula-proposisi.json";
import prasyaratFormula from "./prasyarat-formula.json";
import barisanPembentukan from "./barisan-pembentukan.json";
import valuasiDanKeterpenuhan from "./valuasi-dan-keterpenuhan.json";
import gagasanSemantik from "./gagasan-semantik.json";
import mengapaDerivasi from "./mengapa-derivasi.json";
import sekilasKalkulusSekuen from "./sekilas-kalkulus-sekuen.json";
import sekilasDeduksiAlami from "./sekilas-deduksi-alami.json";
import sekilasTablo from "./sekilas-tablo.json";
import sekilasDerivasiAksiomatik from "./sekilas-derivasi-aksiomatik.json";
import aturanDanDerivasiSekuen from "./aturan-dan-derivasi-sekuen.json";
import aturanPerakitSekuen from "./aturan-perakit-sekuen.json";
import aturanStrukturalSekuen from "./aturan-struktural-sekuen.json";
import derivasiSekuen from "./derivasi-sekuen.json";
import contohDerivasiSekuen from "./contoh-derivasi-sekuen.json";
import gagasanTeoriBuktiSekuen from "./gagasan-teori-bukti-sekuen.json";
import keterturunanDanKonsistensiSekuen from "./keterturunan-dan-konsistensi-sekuen.json";
import keterturunanDanPerakitSekuen from "./keterturunan-dan-perakit-sekuen.json";
import kesehatanSekuen from "./kesehatan-sekuen.json";

/** A card's own title and blurb on one topic's contents page. */
export interface TopicCard {
  /** Replaces the format name above the title, e.g. the kind of game this topic offers. */
  label?: string;
  title: string;
  description: string;
}

/**
 * Per-topic wording for the contents page: each format card names the actual piece
 * (its story, poem, game) and says what it does with this topic, and each group of
 * cards gets a subtitle in the topic's own terms. Topics without a file keep the
 * generic format wording.
 */
export interface TopicCards {
  groups: Partial<Record<string, string>>;
  cards: Partial<Record<FormatSlug, TopicCard>>;
}

const TOPIC_CARDS: Record<string, TopicCards> = {
  ekstensionalitas,
  "himpunan-bagian": himpunanBagian,
  "himpunan-penting": himpunanPenting,
  "gabungan-dan-irisan": gabunganDanIrisan,
  "pasangan-dan-produk": pasanganDanProduk,
  "paradoks-russell": paradoksRussell,
  "relasi-sebagai-himpunan": relasiSebagaiHimpunan,
  "renungan-relasi": renunganRelasi,
  "sifat-khusus-relasi": sifatKhususRelasi,
  "relasi-ekuivalensi": relasiEkuivalensi,
  urutan,
  graf,
  pohon,
  "operasi-relasi": operasiRelasi,
  "dasar-fungsi": dasarFungsi,
  "jenis-fungsi": jenisFungsi,
  "fungsi-sebagai-relasi": fungsiSebagaiRelasi,
  "invers-fungsi": inversFungsi,
  "komposisi-fungsi": komposisiFungsi,
  "fungsi-parsial": fungsiParsial,
  "himpunan-terbilang": himpunanTerbilang,
  "zig-zag-cantor": zigZagCantor,
  "fungsi-pemasangan": fungsiPemasangan,
  "pemasangan-alternatif": pemasanganAlternatif,
  "himpunan-tak-terbilang": himpunanTakTerbilang,
  reduksi,
  "teorema-cantor": teoremaCantor,
  "sama-banyak": samaBanyak,
  "schroder-bernstein": schroderBernstein,
  "bilangan-bulat": bilanganBulat,
  "bilangan-rasional": bilanganRasional,
  "garis-real": garisReal,
  "potongan-dedekind": potonganDedekind,
  "barisan-cauchy": barisanCauchy,
  "renungan-aritmetisasi": renunganAritmetisasi,
  "hotel-hilbert": hotelHilbert,
  "aljabar-dedekind": aljabarDedekind,
  "induksi-dedekind": induksiDedekind,
  "bukti-dedekind": buktiDedekind,
  "bukti-schroder-bernstein": buktiSchroderBernstein,
  "gelanggang-dan-medan": gelanggangDanMedan,
  "bahasa-proposisi": bahasaProposisi,
  "formula-proposisi": formulaProposisi,
  "prasyarat-formula": prasyaratFormula,
  "barisan-pembentukan": barisanPembentukan,
  "valuasi-dan-keterpenuhan": valuasiDanKeterpenuhan,
  "gagasan-semantik": gagasanSemantik,
  "mengapa-derivasi": mengapaDerivasi,
  "sekilas-kalkulus-sekuen": sekilasKalkulusSekuen,
  "sekilas-deduksi-alami": sekilasDeduksiAlami,
  "sekilas-tablo": sekilasTablo,
  "sekilas-derivasi-aksiomatik": sekilasDerivasiAksiomatik,
  "aturan-dan-derivasi-sekuen": aturanDanDerivasiSekuen,
  "aturan-perakit-sekuen": aturanPerakitSekuen,
  "aturan-struktural-sekuen": aturanStrukturalSekuen,
  "derivasi-sekuen": derivasiSekuen,
  "contoh-derivasi-sekuen": contohDerivasiSekuen,
  "gagasan-teori-bukti-sekuen": gagasanTeoriBuktiSekuen,
  "keterturunan-dan-konsistensi-sekuen": keterturunanDanKonsistensiSekuen,
  "keterturunan-dan-perakit-sekuen": keterturunanDanPerakitSekuen,
  "kesehatan-sekuen": kesehatanSekuen,
};

export const topicCardsFor = (sectionSlug: string): TopicCards | undefined => TOPIC_CARDS[sectionSlug];
