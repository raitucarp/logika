import type { GameDefinition } from "./types";
import dermaga from "./ekstensionalitas.json";
import candi from "./himpunan-bagian.json";
import benteng from "./himpunan-penting.json";
import subak from "./gabungan-dan-irisan.json";
import cermin from "./paradoks-russell.json";
import jala from "./pasangan-dan-produk.json";
import pasar from "./sifat-khusus-relasi.json";
import tikar from "./relasi-sebagai-himpunan.json";
import pendapa from "./renungan-relasi.json";
import rempah from "./graf.json";
import undak from "./urutan.json";
import kerabat from "./relasi-ekuivalensi.json";
import tenun from "./operasi-relasi.json";
import beringin from "./pohon.json";
import saman from "./jenis-fungsi.json";
import kincir from "./dasar-fungsi.json";
import canting from "./fungsi-sebagai-relasi.json";
import lontara from "./invers-fungsi.json";
import suar from "./fungsi-parsial.json";
import sagu from "./komposisi-fungsi.json";
import laci from "./fungsi-pemasangan.json";
import garam from "./zig-zag-cantor.json";
import betang from "./himpunan-terbilang.json";
import kolintang from "./himpunan-tak-terbilang.json";
import jalur from "./pemasangan-alternatif.json";
import karbit from "./reduksi.json";
import palang from "./teorema-cantor.json";
import korakora from "./schroder-bernstein.json";
import begibung from "./sama-banyak.json";
import teh from "./bilangan-rasional.json";
import tongkonan from "./garis-real.json";
import muncar from "./bilangan-bulat.json";
import sandeq from "./gelanggang-dan-medan.json";
import musi from "./renungan-aritmetisasi.json";
import sasando from "./barisan-cauchy.json";
import limboto from "./potongan-dedekind.json";

/** One game per topic, in reading order. JSON widens the level and piece kinds to strings, hence the declared shape. */
const GAMES: GameDefinition[] = [
  dermaga,
  candi,
  benteng,
  subak,
  cermin,
  jala,
  pasar,
  tikar,
  pendapa,
  rempah,
  undak,
  kerabat,
  tenun,
  beringin,
  saman,
  kincir,
  canting,
  lontara,
  suar,
  sagu,
  laci,
  garam,
  betang,
  kolintang,
  jalur,
  karbit,
  palang,
  korakora,
  begibung,
  teh,
  tongkonan,
  muncar,
  sandeq,
  musi,
  sasando,
  limboto,
] as GameDefinition[];

export function getGameBySection(sectionSlug: string): GameDefinition | undefined {
  const isGameSectionSlugOfSectionSlug = ({
    sectionSlug: gameSectionSlug,
  }: GameDefinition<unknown, Record<string, string>>) => gameSectionSlug === sectionSlug;
  return GAMES.find(isGameSectionSlugOfSectionSlug);
}

export type { GameDefinition, GameLevel } from "./types";
