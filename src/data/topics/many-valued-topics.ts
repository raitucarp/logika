import type { TopicContent } from "@/data/topic-schema";
import { MENGAPA_BANYAK_NILAI_TOPIC } from "./mengapa-banyak-nilai";
import { BAHASA_DAN_PENGHUBUNG_BANYAK_NILAI_TOPIC } from "./bahasa-dan-penghubung-banyak-nilai";
import { FORMULA_BANYAK_NILAI_TOPIC } from "./formula-banyak-nilai";
import { MATRIKS_LOGIKA_TOPIC } from "./matriks-logika";
import { VALUASI_DAN_KETERPENUHAN_BANYAK_NILAI_TOPIC } from "./valuasi-dan-keterpenuhan-banyak-nilai";
import { GAGASAN_SEMANTIK_BANYAK_NILAI_TOPIC } from "./gagasan-semantik-banyak-nilai";
import { BANYAK_NILAI_SEBAGAI_SUBLOGIKA_TOPIC } from "./banyak-nilai-sebagai-sublogika";
import { MENGAPA_TIGA_NILAI_TOPIC } from "./mengapa-tiga-nilai";
import { LOGIKA_LUKASIEWICZ_TIGA_NILAI_TOPIC } from "./logika-lukasiewicz-tiga-nilai";
import { LOGIKA_KLEENE_TOPIC } from "./logika-kleene";
import { LOGIKA_GODEL_TIGA_NILAI_TOPIC } from "./logika-godel-tiga-nilai";
import { LEBIH_DARI_SATU_NILAI_TERPILIH_TOPIC } from "./lebih-dari-satu-nilai-terpilih";
import { MENGAPA_TAK_HINGGA_NILAI_TOPIC } from "./mengapa-tak-hingga-nilai";
import { LOGIKA_LUKASIEWICZ_TAK_HINGGA_NILAI_TOPIC } from "./logika-lukasiewicz-tak-hingga-nilai";
import { LOGIKA_GODEL_TAK_HINGGA_NILAI_TOPIC } from "./logika-godel-tak-hingga-nilai";
import { MENGAPA_SEKUEN_BANYAK_NILAI_TOPIC } from "./mengapa-sekuen-banyak-nilai";
import { ATURAN_DAN_DERIVASI_SEKUEN_BANYAK_NILAI_TOPIC } from "./aturan-dan-derivasi-sekuen-banyak-nilai";
import { ATURAN_STRUKTURAL_SEKUEN_BANYAK_NILAI_TOPIC } from "./aturan-struktural-sekuen-banyak-nilai";
import { ATURAN_PENGHUBUNG_SEKUEN_BANYAK_NILAI_TOPIC } from "./aturan-penghubung-sekuen-banyak-nilai";

/** Sections of the many-valued logic part, chapter by chapter. */
export const MANY_VALUED_TOPICS: Record<string, TopicContent> = {
  "mengapa-banyak-nilai": MENGAPA_BANYAK_NILAI_TOPIC,
  "bahasa-dan-penghubung-banyak-nilai": BAHASA_DAN_PENGHUBUNG_BANYAK_NILAI_TOPIC,
  "formula-banyak-nilai": FORMULA_BANYAK_NILAI_TOPIC,
  "matriks-logika": MATRIKS_LOGIKA_TOPIC,
  "valuasi-dan-keterpenuhan-banyak-nilai": VALUASI_DAN_KETERPENUHAN_BANYAK_NILAI_TOPIC,
  "gagasan-semantik-banyak-nilai": GAGASAN_SEMANTIK_BANYAK_NILAI_TOPIC,
  "banyak-nilai-sebagai-sublogika": BANYAK_NILAI_SEBAGAI_SUBLOGIKA_TOPIC,
  "mengapa-tiga-nilai": MENGAPA_TIGA_NILAI_TOPIC,
  "logika-lukasiewicz-tiga-nilai": LOGIKA_LUKASIEWICZ_TIGA_NILAI_TOPIC,
  "logika-kleene": LOGIKA_KLEENE_TOPIC,
  "logika-godel-tiga-nilai": LOGIKA_GODEL_TIGA_NILAI_TOPIC,
  "lebih-dari-satu-nilai-terpilih": LEBIH_DARI_SATU_NILAI_TERPILIH_TOPIC,
  "mengapa-tak-hingga-nilai": MENGAPA_TAK_HINGGA_NILAI_TOPIC,
  "logika-lukasiewicz-tak-hingga-nilai": LOGIKA_LUKASIEWICZ_TAK_HINGGA_NILAI_TOPIC,
  "logika-godel-tak-hingga-nilai": LOGIKA_GODEL_TAK_HINGGA_NILAI_TOPIC,
  "mengapa-sekuen-banyak-nilai": MENGAPA_SEKUEN_BANYAK_NILAI_TOPIC,
  "aturan-dan-derivasi-sekuen-banyak-nilai": ATURAN_DAN_DERIVASI_SEKUEN_BANYAK_NILAI_TOPIC,
  "aturan-struktural-sekuen-banyak-nilai": ATURAN_STRUKTURAL_SEKUEN_BANYAK_NILAI_TOPIC,
  "aturan-penghubung-sekuen-banyak-nilai": ATURAN_PENGHUBUNG_SEKUEN_BANYAK_NILAI_TOPIC,
};
