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

const GAMES: GameDefinition[] = [dermaga, candi, benteng, subak, cermin, jala, pasar, tikar, pendapa, rempah, undak, kerabat, tenun, beringin, saman, kincir, canting, lontara, suar, sagu] as GameDefinition[];

export function getGameBySection(sectionSlug: string): GameDefinition | undefined {
  return GAMES.find((game) => game.sectionSlug === sectionSlug);
}

export type { GameDefinition, GameLevel } from "./types";
