import type { TopicContent } from "@/data/topic-schema";
import { ATURAN_DAN_DERIVASI_SEKUEN_TOPIC } from "./aturan-dan-derivasi-sekuen";
import { ATURAN_PERAKIT_SEKUEN_TOPIC } from "./aturan-perakit-sekuen";
import { ATURAN_STRUKTURAL_SEKUEN_TOPIC } from "./aturan-struktural-sekuen";
import { DERIVASI_SEKUEN_TOPIC } from "./derivasi-sekuen";
import { CONTOH_DERIVASI_SEKUEN_TOPIC } from "./contoh-derivasi-sekuen";
import { GAGASAN_TEORI_BUKTI_SEKUEN_TOPIC } from "./gagasan-teori-bukti-sekuen";
import { KETERTURUNAN_DAN_KONSISTENSI_SEKUEN_TOPIC } from "./keterturunan-dan-konsistensi-sekuen";
import { KETERTURUNAN_DAN_PERAKIT_SEKUEN_TOPIC } from "./keterturunan-dan-perakit-sekuen";
import { KESEHATAN_SEKUEN_TOPIC } from "./kesehatan-sekuen";
import { ATURAN_DAN_DERIVASI_DEDUKSI_ALAMI_TOPIC } from "./aturan-dan-derivasi-deduksi-alami";
import { ATURAN_PERAKIT_DEDUKSI_ALAMI_TOPIC } from "./aturan-perakit-deduksi-alami";
import { DERIVASI_DEDUKSI_ALAMI_TOPIC } from "./derivasi-deduksi-alami";
import { CONTOH_DERIVASI_DEDUKSI_ALAMI_TOPIC } from "./contoh-derivasi-deduksi-alami";
import { GAGASAN_TEORI_BUKTI_DEDUKSI_ALAMI_TOPIC } from "./gagasan-teori-bukti-deduksi-alami";
import { KETERTURUNAN_DAN_KONSISTENSI_DEDUKSI_ALAMI_TOPIC } from "./keterturunan-dan-konsistensi-deduksi-alami";
import { KETERTURUNAN_DAN_PERAKIT_DEDUKSI_ALAMI_TOPIC } from "./keterturunan-dan-perakit-deduksi-alami";
import { KESEHATAN_DEDUKSI_ALAMI_TOPIC } from "./kesehatan-deduksi-alami";
import { ATURAN_DAN_TABLO_TOPIC } from "./aturan-dan-tablo";
import { ATURAN_PERAKIT_TABLO_TOPIC } from "./aturan-perakit-tablo";
import { BENTUK_TABLO_TOPIC } from "./bentuk-tablo";
import { CONTOH_TABLO_TOPIC } from "./contoh-tablo";
import { GAGASAN_TEORI_BUKTI_TABLO_TOPIC } from "./gagasan-teori-bukti-tablo";
import { KETERTURUNAN_DAN_KONSISTENSI_TABLO_TOPIC } from "./keterturunan-dan-konsistensi-tablo";
import { KETERTURUNAN_DAN_PERAKIT_TABLO_TOPIC } from "./keterturunan-dan-perakit-tablo";
import { KESEHATAN_TABLO_TOPIC } from "./kesehatan-tablo";
import { ATURAN_DAN_DERIVASI_AKSIOMATIK_TOPIC } from "./aturan-dan-derivasi-aksiomatik";
import { AKSIOMA_PERAKIT_AKSIOMATIK_TOPIC } from "./aksioma-perakit-aksiomatik";
import { CONTOH_DERIVASI_AKSIOMATIK_TOPIC } from "./contoh-derivasi-aksiomatik";
import { GAGASAN_TEORI_BUKTI_AKSIOMATIK_TOPIC } from "./gagasan-teori-bukti-aksiomatik";
import { TEOREMA_DEDUKSI_AKSIOMATIK_TOPIC } from "./teorema-deduksi-aksiomatik";
import { KETERTURUNAN_DAN_KONSISTENSI_AKSIOMATIK_TOPIC } from "./keterturunan-dan-konsistensi-aksiomatik";
import { KETERTURUNAN_DAN_PERAKIT_AKSIOMATIK_TOPIC } from "./keterturunan-dan-perakit-aksiomatik";
import { KESEHATAN_AKSIOMATIK_TOPIC } from "./kesehatan-aksiomatik";

/** Sections of the proof-system chapters: sequent calculus, natural deduction, tableaux and axiomatic derivations. */
export const PROOF_SYSTEM_TOPICS: Record<string, TopicContent> = {
  "aturan-dan-derivasi-sekuen": ATURAN_DAN_DERIVASI_SEKUEN_TOPIC,
  "aturan-perakit-sekuen": ATURAN_PERAKIT_SEKUEN_TOPIC,
  "aturan-struktural-sekuen": ATURAN_STRUKTURAL_SEKUEN_TOPIC,
  "derivasi-sekuen": DERIVASI_SEKUEN_TOPIC,
  "contoh-derivasi-sekuen": CONTOH_DERIVASI_SEKUEN_TOPIC,
  "gagasan-teori-bukti-sekuen": GAGASAN_TEORI_BUKTI_SEKUEN_TOPIC,
  "keterturunan-dan-konsistensi-sekuen": KETERTURUNAN_DAN_KONSISTENSI_SEKUEN_TOPIC,
  "keterturunan-dan-perakit-sekuen": KETERTURUNAN_DAN_PERAKIT_SEKUEN_TOPIC,
  "kesehatan-sekuen": KESEHATAN_SEKUEN_TOPIC,
  "aturan-dan-derivasi-deduksi-alami": ATURAN_DAN_DERIVASI_DEDUKSI_ALAMI_TOPIC,
  "aturan-perakit-deduksi-alami": ATURAN_PERAKIT_DEDUKSI_ALAMI_TOPIC,
  "derivasi-deduksi-alami": DERIVASI_DEDUKSI_ALAMI_TOPIC,
  "contoh-derivasi-deduksi-alami": CONTOH_DERIVASI_DEDUKSI_ALAMI_TOPIC,
  "gagasan-teori-bukti-deduksi-alami": GAGASAN_TEORI_BUKTI_DEDUKSI_ALAMI_TOPIC,
  "keterturunan-dan-konsistensi-deduksi-alami": KETERTURUNAN_DAN_KONSISTENSI_DEDUKSI_ALAMI_TOPIC,
  "keterturunan-dan-perakit-deduksi-alami": KETERTURUNAN_DAN_PERAKIT_DEDUKSI_ALAMI_TOPIC,
  "kesehatan-deduksi-alami": KESEHATAN_DEDUKSI_ALAMI_TOPIC,
  "aturan-dan-tablo": ATURAN_DAN_TABLO_TOPIC,
  "aturan-perakit-tablo": ATURAN_PERAKIT_TABLO_TOPIC,
  "bentuk-tablo": BENTUK_TABLO_TOPIC,
  "contoh-tablo": CONTOH_TABLO_TOPIC,
  "gagasan-teori-bukti-tablo": GAGASAN_TEORI_BUKTI_TABLO_TOPIC,
  "keterturunan-dan-konsistensi-tablo": KETERTURUNAN_DAN_KONSISTENSI_TABLO_TOPIC,
  "keterturunan-dan-perakit-tablo": KETERTURUNAN_DAN_PERAKIT_TABLO_TOPIC,
  "kesehatan-tablo": KESEHATAN_TABLO_TOPIC,
  "aturan-dan-derivasi-aksiomatik": ATURAN_DAN_DERIVASI_AKSIOMATIK_TOPIC,
  "aksioma-perakit-aksiomatik": AKSIOMA_PERAKIT_AKSIOMATIK_TOPIC,
  "contoh-derivasi-aksiomatik": CONTOH_DERIVASI_AKSIOMATIK_TOPIC,
  "gagasan-teori-bukti-aksiomatik": GAGASAN_TEORI_BUKTI_AKSIOMATIK_TOPIC,
  "teorema-deduksi-aksiomatik": TEOREMA_DEDUKSI_AKSIOMATIK_TOPIC,
  "keterturunan-dan-konsistensi-aksiomatik": KETERTURUNAN_DAN_KONSISTENSI_AKSIOMATIK_TOPIC,
  "keterturunan-dan-perakit-aksiomatik": KETERTURUNAN_DAN_PERAKIT_AKSIOMATIK_TOPIC,
  "kesehatan-aksiomatik": KESEHATAN_AKSIOMATIK_TOPIC,
};
