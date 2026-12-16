/**
 * Schema for the isometric game of each topic (one JSON file per topic under
 * `src/data/games/`). Wording lives in the JSON; the game module only reads it.
 */
export interface GameLevel<Spec> {
  id: string;
  /** Short level name shown on the level map. */
  name: string;
  /** Story-flavoured setup shown before the level starts. */
  briefing: string;
  /** One-line goal shown in the HUD while playing. */
  objective: string;
  /** What the player should now understand (may contain inline math). */
  insight: string;
  /** Optional display formula (KaTeX) that names the idea formally. */
  formula?: string;
  /** Seconds a calm player needs; used to show the estimated length. */
  estimatedSeconds: number;
  /** Game-specific level data, typed by each game module. */
  spec: Spec;
}

export interface GameDefinition<Spec = unknown, Labels = Record<string, string>> {
  /** Section slug this game belongs to (e.g. `ekstensionalitas`). */
  sectionSlug: string;
  /** Module key in the game registry. */
  engine: "dermaga" | "candi" | "benteng" | "subak" | "cermin" | "jala" | "pasar" | "tikar" | "pendapa"
    | "rempah" | "undak" | "kerabat" | "tenun" | "beringin" | "saman" | "kincir" | "canting" | "lontara" | "suar" | "sagu" | "laci" | "garam" | "betang" | "kolintang" | "jalur" | "karbit" | "palang" | "korakora" | "begibung" | "teh" | "tongkonan" | "muncar" | "sandeq" | "musi" | "sasando" | "limboto";
  title: string;
  subtitle: string;
  /** Genre label shown to players, e.g. "Teka-teki Sortir Waktu Nyata". */
  genre: string;
  premise: string;
  /** How to play, one short line each. */
  controls: string[];
  /** Short list of ideas the whole game teaches. */
  learns: string[];
  outro: { title: string; body: string };
  labels: Labels;
  levels: GameLevel<Spec>[];
}
