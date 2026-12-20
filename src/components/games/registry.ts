import { match } from "ts-pattern";
import type { GameDefinition } from "@/data/games/types";
import type { GameModule } from "./engine/types";

export type AnyModule = GameModule<unknown, Record<string, string>>;

/** Each module only ever receives the levels and labels of its own JSON file, so the shell may treat them all alike. */
const toAnyModule = <LevelSpecification, Labels>(gameModule: GameModule<LevelSpecification, Labels>) =>
  gameModule as unknown as AnyModule;

const loadDermaga = async () => toAnyModule((await import("./dermaga")).dermagaGame);
const loadCandi = async () => toAnyModule((await import("./candi")).candiGame);
const loadBenteng = async () => toAnyModule((await import("./benteng")).bentengGame);
const loadSubak = async () => toAnyModule((await import("./subak")).subakGame);
const loadCermin = async () => toAnyModule((await import("./cermin")).cerminGame);
const loadJala = async () => toAnyModule((await import("./jala")).jalaGame);
const loadPasar = async () => toAnyModule((await import("./pasar")).pasarGame);
const loadTikar = async () => toAnyModule((await import("./tikar")).tikarGame);
const loadPendapa = async () => toAnyModule((await import("./pendapa")).pendapaGame);
const loadRempah = async () => toAnyModule((await import("./rempah")).rempahGame);
const loadUndak = async () => toAnyModule((await import("./undak")).undakGame);
const loadKerabat = async () => toAnyModule((await import("./kerabat")).kerabatGame);
const loadTenun = async () => toAnyModule((await import("./tenun")).tenunGame);
const loadBeringin = async () => toAnyModule((await import("./beringin")).beringinGame);
const loadSaman = async () => toAnyModule((await import("./saman")).samanGame);
const loadKincir = async () => toAnyModule((await import("./kincir")).kincirGame);
const loadCanting = async () => toAnyModule((await import("./canting")).cantingGame);
const loadLontara = async () => toAnyModule((await import("./lontara")).lontaraGame);
const loadSuar = async () => toAnyModule((await import("./suar")).suarGame);
const loadSagu = async () => toAnyModule((await import("./sagu")).saguGame);
const loadLaci = async () => toAnyModule((await import("./laci")).laciGame);
const loadGaram = async () => toAnyModule((await import("./garam")).garamGame);
const loadBetang = async () => toAnyModule((await import("./betang")).betangGame);
const loadKolintang = async () => toAnyModule((await import("./kolintang")).kolintangGame);
const loadJalur = async () => toAnyModule((await import("./jalur")).jalurGame);
const loadKarbit = async () => toAnyModule((await import("./karbit")).karbitGame);
const loadPalang = async () => toAnyModule((await import("./palang")).palangGame);
const loadKorakora = async () => toAnyModule((await import("./korakora")).korakoraGame);
const loadBegibung = async () => toAnyModule((await import("./begibung")).begibungGame);
const loadTeh = async () => toAnyModule((await import("./teh")).tehGame);
const loadTongkonan = async () => toAnyModule((await import("./tongkonan")).tongkonanGame);
const loadMuncar = async () => toAnyModule((await import("./muncar")).muncarGame);
const loadSandeq = async () => toAnyModule((await import("./sandeq")).sandeqGame);
const loadMusi = async () => toAnyModule((await import("./musi")).musiGame);
const loadSasando = async () => toAnyModule((await import("./sasando")).sasandoGame);
const loadLimboto = async () => toAnyModule((await import("./limboto")).limbotoGame);

/**
 * Lazy game modules, one per engine key, so each game's code is only
 * downloaded on its own page.
 */
export function loadGameModule(engine: GameDefinition["engine"]): Promise<AnyModule> {
  return match(engine)
    .with("dermaga", loadDermaga)
    .with("candi", loadCandi)
    .with("benteng", loadBenteng)
    .with("subak", loadSubak)
    .with("cermin", loadCermin)
    .with("jala", loadJala)
    .with("pasar", loadPasar)
    .with("tikar", loadTikar)
    .with("pendapa", loadPendapa)
    .with("rempah", loadRempah)
    .with("undak", loadUndak)
    .with("kerabat", loadKerabat)
    .with("tenun", loadTenun)
    .with("beringin", loadBeringin)
    .with("saman", loadSaman)
    .with("kincir", loadKincir)
    .with("canting", loadCanting)
    .with("lontara", loadLontara)
    .with("suar", loadSuar)
    .with("sagu", loadSagu)
    .with("laci", loadLaci)
    .with("garam", loadGaram)
    .with("betang", loadBetang)
    .with("kolintang", loadKolintang)
    .with("jalur", loadJalur)
    .with("karbit", loadKarbit)
    .with("palang", loadPalang)
    .with("korakora", loadKorakora)
    .with("begibung", loadBegibung)
    .with("teh", loadTeh)
    .with("tongkonan", loadTongkonan)
    .with("muncar", loadMuncar)
    .with("sandeq", loadSandeq)
    .with("musi", loadMusi)
    .with("sasando", loadSasando)
    .with("limboto", loadLimboto)
    .exhaustive();
}
