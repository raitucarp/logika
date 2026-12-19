import { match } from "ts-pattern";
import type { GameDefinition } from "@/data/games/types";
import type { GameModule } from "./engine/types";

type AnyModule = GameModule<unknown, Record<string, string>>;

/** Each module only ever receives the levels and labels of its own JSON file, so the shell may treat them all alike. */
const toAnyModule = <Spec, Labels>(gameModule: GameModule<Spec, Labels>) => gameModule as unknown as AnyModule;

/**
 * Lazy game modules, one per engine key, so each game's code is only
 * downloaded on its own page.
 */
export function loadGameModule(engine: GameDefinition["engine"]): Promise<AnyModule> {
  return match(engine)
    .with("dermaga", () => import("./dermaga").then(({ dermagaGame }) => toAnyModule(dermagaGame)))
    .with("candi", () => import("./candi").then(({ candiGame }) => toAnyModule(candiGame)))
    .with("benteng", () => import("./benteng").then(({ bentengGame }) => toAnyModule(bentengGame)))
    .with("subak", () => import("./subak").then(({ subakGame }) => toAnyModule(subakGame)))
    .with("cermin", () => import("./cermin").then(({ cerminGame }) => toAnyModule(cerminGame)))
    .with("jala", () => import("./jala").then(({ jalaGame }) => toAnyModule(jalaGame)))
    .with("pasar", () => import("./pasar").then(({ pasarGame }) => toAnyModule(pasarGame)))
    .with("tikar", () => import("./tikar").then(({ tikarGame }) => toAnyModule(tikarGame)))
    .with("pendapa", () => import("./pendapa").then(({ pendapaGame }) => toAnyModule(pendapaGame)))
    .with("rempah", () => import("./rempah").then(({ rempahGame }) => toAnyModule(rempahGame)))
    .with("undak", () => import("./undak").then(({ undakGame }) => toAnyModule(undakGame)))
    .with("kerabat", () => import("./kerabat").then(({ kerabatGame }) => toAnyModule(kerabatGame)))
    .with("tenun", () => import("./tenun").then(({ tenunGame }) => toAnyModule(tenunGame)))
    .with("beringin", () => import("./beringin").then(({ beringinGame }) => toAnyModule(beringinGame)))
    .with("saman", () => import("./saman").then(({ samanGame }) => toAnyModule(samanGame)))
    .with("kincir", () => import("./kincir").then(({ kincirGame }) => toAnyModule(kincirGame)))
    .with("canting", () => import("./canting").then(({ cantingGame }) => toAnyModule(cantingGame)))
    .with("lontara", () => import("./lontara").then(({ lontaraGame }) => toAnyModule(lontaraGame)))
    .with("suar", () => import("./suar").then(({ suarGame }) => toAnyModule(suarGame)))
    .with("sagu", () => import("./sagu").then(({ saguGame }) => toAnyModule(saguGame)))
    .with("laci", () => import("./laci").then(({ laciGame }) => toAnyModule(laciGame)))
    .with("garam", () => import("./garam").then(({ garamGame }) => toAnyModule(garamGame)))
    .with("betang", () => import("./betang").then(({ betangGame }) => toAnyModule(betangGame)))
    .with("kolintang", () => import("./kolintang").then(({ kolintangGame }) => toAnyModule(kolintangGame)))
    .with("jalur", () => import("./jalur").then(({ jalurGame }) => toAnyModule(jalurGame)))
    .with("karbit", () => import("./karbit").then(({ karbitGame }) => toAnyModule(karbitGame)))
    .with("palang", () => import("./palang").then(({ palangGame }) => toAnyModule(palangGame)))
    .with("korakora", () => import("./korakora").then(({ korakoraGame }) => toAnyModule(korakoraGame)))
    .with("begibung", () => import("./begibung").then(({ begibungGame }) => toAnyModule(begibungGame)))
    .with("teh", () => import("./teh").then(({ tehGame }) => toAnyModule(tehGame)))
    .with("tongkonan", () => import("./tongkonan").then(({ tongkonanGame }) => toAnyModule(tongkonanGame)))
    .with("muncar", () => import("./muncar").then(({ muncarGame }) => toAnyModule(muncarGame)))
    .with("sandeq", () => import("./sandeq").then(({ sandeqGame }) => toAnyModule(sandeqGame)))
    .with("musi", () => import("./musi").then(({ musiGame }) => toAnyModule(musiGame)))
    .with("sasando", () => import("./sasando").then(({ sasandoGame }) => toAnyModule(sasandoGame)))
    .with("limboto", () => import("./limboto").then(({ limbotoGame }) => toAnyModule(limbotoGame)))
    .exhaustive();
}
