import { PROPOSITION_TOPIC_CARDS } from "./proposition-topic-cards";
import { FIRST_ORDER_TOPIC_CARDS } from "./first-order-topic-cards";
import { MODEL_THEORY_TOPIC_CARDS } from "./model-theory-topic-cards";
import { COMPUTABILITY_TOPIC_CARDS } from "./computability-topic-cards";
import { TURING_MACHINE_TOPIC_CARDS } from "./turing-machine-topic-cards";
import { INCOMPLETENESS_TOPIC_CARDS } from "./incompleteness-topic-cards";
import { SECOND_ORDER_TOPIC_CARDS } from "./second-order-topic-cards";
import { LAMBDA_CALCULUS_TOPIC_CARDS } from "./lambda-calculus-topic-cards";
import { MANY_VALUED_TOPIC_CARDS } from "./many-valued-topic-cards";
import type { TopicCards } from "./topic-card-types";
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

const TOPIC_CARDS: Record<string, TopicCards> = {
  ...PROPOSITION_TOPIC_CARDS,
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
  ...FIRST_ORDER_TOPIC_CARDS,
  ...MODEL_THEORY_TOPIC_CARDS,
  ...COMPUTABILITY_TOPIC_CARDS,
  ...TURING_MACHINE_TOPIC_CARDS,
  ...INCOMPLETENESS_TOPIC_CARDS,
  ...SECOND_ORDER_TOPIC_CARDS,
  ...LAMBDA_CALCULUS_TOPIC_CARDS,
  ...MANY_VALUED_TOPIC_CARDS,
};

export type { TopicCard, TopicCards } from "./topic-card-types";

export const topicCardsFor = (sectionSlug: string): TopicCards | undefined => TOPIC_CARDS[sectionSlug];
