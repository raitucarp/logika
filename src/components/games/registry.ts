import { match } from "ts-pattern";
import type { GameDefinition } from "@/data/games/types";
import type { GameModule } from "./engine/types";

type AnyModule = GameModule<unknown, Record<string, string>>;

/**
 * Lazy game modules, one per engine key, so each game's code is only
 * downloaded on its own page.
 */
export function loadGameModule(engine: GameDefinition["engine"]): Promise<AnyModule> {
  return match(engine)
    .with("dermaga", () => import("./dermaga").then((m) => m.dermagaGame as unknown as AnyModule))
    .with("candi", () => import("./candi").then((m) => m.candiGame as unknown as AnyModule))
    .with("benteng", () => import("./benteng").then((m) => m.bentengGame as unknown as AnyModule))
    .with("subak", () => import("./subak").then((m) => m.subakGame as unknown as AnyModule))
    .with("cermin", () => import("./cermin").then((m) => m.cerminGame as unknown as AnyModule))
    .with("jala", () => import("./jala").then((m) => m.jalaGame as unknown as AnyModule))
    .with("pasar", () => import("./pasar").then((m) => m.pasarGame as unknown as AnyModule))
    .with("tikar", () => import("./tikar").then((m) => m.tikarGame as unknown as AnyModule))
    .with("pendapa", () => import("./pendapa").then((m) => m.pendapaGame as unknown as AnyModule))
    .with("rempah", () => import("./rempah").then((m) => m.rempahGame as unknown as AnyModule))
    .with("undak", () => import("./undak").then((m) => m.undakGame as unknown as AnyModule))
    .with("kerabat", () => import("./kerabat").then((m) => m.kerabatGame as unknown as AnyModule))
    .with("tenun", () => import("./tenun").then((m) => m.tenunGame as unknown as AnyModule))
    .with("beringin", () => import("./beringin").then((m) => m.beringinGame as unknown as AnyModule))
    .with("saman", () => import("./saman").then((m) => m.samanGame as unknown as AnyModule))
    .with("kincir", () => import("./kincir").then((m) => m.kincirGame as unknown as AnyModule))
    .with("canting", () => import("./canting").then((m) => m.cantingGame as unknown as AnyModule))
    .with("lontara", () => import("./lontara").then((m) => m.lontaraGame as unknown as AnyModule))
    .with("suar", () => import("./suar").then((m) => m.suarGame as unknown as AnyModule))
    .with("sagu", () => import("./sagu").then((m) => m.saguGame as unknown as AnyModule))
    .with("laci", () => import("./laci").then((m) => m.laciGame as unknown as AnyModule))
    .with("garam", () => import("./garam").then((m) => m.garamGame as unknown as AnyModule))
    .with("betang", () => import("./betang").then((m) => m.betangGame as unknown as AnyModule))
    .with("kolintang", () => import("./kolintang").then((m) => m.kolintangGame as unknown as AnyModule))
    .with("jalur", () => import("./jalur").then((m) => m.jalurGame as unknown as AnyModule))
    .with("karbit", () => import("./karbit").then((m) => m.karbitGame as unknown as AnyModule))
    .with("palang", () => import("./palang").then((m) => m.palangGame as unknown as AnyModule))
    .with("korakora", () => import("./korakora").then((m) => m.korakoraGame as unknown as AnyModule))
    .with("begibung", () => import("./begibung").then((m) => m.begibungGame as unknown as AnyModule))
    .with("teh", () => import("./teh").then((m) => m.tehGame as unknown as AnyModule))
    .with("tongkonan", () => import("./tongkonan").then((m) => m.tongkonanGame as unknown as AnyModule))
    .with("muncar", () => import("./muncar").then((m) => m.muncarGame as unknown as AnyModule))
    .with("sandeq", () => import("./sandeq").then((m) => m.sandeqGame as unknown as AnyModule))
    .with("musi", () => import("./musi").then((m) => m.musiGame as unknown as AnyModule))
    .with("sasando", () => import("./sasando").then((m) => m.sasandoGame as unknown as AnyModule))
    .with("limboto", () => import("./limboto").then((m) => m.limbotoGame as unknown as AnyModule))
    .exhaustive();
}
