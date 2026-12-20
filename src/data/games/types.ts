/**
 * Schema for the isometric game of each topic (one JSON file per topic under
 * `src/data/games/`). Wording lives in the JSON; the game module only reads it.
 */
export interface GameLevel<Specification> {
  readonly id: string;
  /** Short level name shown on the level map. */
  readonly name: string;
  /** Story-flavoured setup shown before the level starts. */
  readonly briefing: string;
  /** One-line goal shown in the HUD while playing. */
  readonly objective: string;
  /** What the player should now understand (may contain inline math). */
  readonly insight: string;
  /** Optional display formula (KaTeX) that names the idea formally. */
  readonly formula?: string;
  /** Seconds a calm player needs; used to show the estimated length. */
  readonly estimatedSeconds: number;
  /** Game-specific level data, typed by each game module. */
  readonly specification: Specification;
}

export interface GameDefinition<Specification = unknown, Labels = Record<string, string>> {
  /** Section slug this game belongs to (e.g. `ekstensionalitas`). */
  readonly sectionSlug: string;
  /** Module key in the game registry. */
  readonly engine:
    | "dermaga"
    | "candi"
    | "benteng"
    | "subak"
    | "cermin"
    | "jala"
    | "pasar"
    | "tikar"
    | "pendapa"
    | "rempah"
    | "undak"
    | "kerabat"
    | "tenun"
    | "beringin"
    | "saman"
    | "kincir"
    | "canting"
    | "lontara"
    | "suar"
    | "sagu"
    | "laci"
    | "garam"
    | "betang"
    | "kolintang"
    | "jalur"
    | "karbit"
    | "palang"
    | "korakora"
    | "begibung"
    | "teh"
    | "tongkonan"
    | "muncar"
    | "sandeq"
    | "musi"
    | "sasando"
    | "limboto";
  readonly title: string;
  readonly subtitle: string;
  /** Genre label shown to players, e.g. "Teka-teki Sortir Waktu Nyata". */
  readonly genre: string;
  readonly premise: string;
  /** How to play, one short line each. */
  readonly controls: readonly string[];
  /** Short list of ideas the whole game teaches. */
  readonly learns: readonly string[];
  readonly outro: { readonly title: string; readonly body: string };
  readonly labels: Labels;
  readonly levels: readonly GameLevel<Specification>[];
}
