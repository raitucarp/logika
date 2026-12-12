import type { GameDefinition } from "./types";
import dermaga from "./ekstensionalitas.json";
import candi from "./himpunan-bagian.json";
import benteng from "./himpunan-penting.json";
import subak from "./gabungan-dan-irisan.json";
import cermin from "./paradoks-russell.json";
import jala from "./pasangan-dan-produk.json";

const GAMES: GameDefinition[] = [dermaga, candi, benteng, subak, cermin, jala] as GameDefinition[];

export function getGameBySection(sectionSlug: string): GameDefinition | undefined {
  return GAMES.find((game) => game.sectionSlug === sectionSlug);
}

export type { GameDefinition, GameLevel } from "./types";
