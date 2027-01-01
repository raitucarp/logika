import type { TopicCards } from "./topic-card-types";
import bahasaProposisi from "./bahasa-proposisi.json";
import formulaProposisi from "./formula-proposisi.json";
import prasyaratFormula from "./prasyarat-formula.json";
import barisanPembentukan from "./barisan-pembentukan.json";
import valuasiDanKeterpenuhan from "./valuasi-dan-keterpenuhan.json";
import gagasanSemantik from "./gagasan-semantik.json";
import mengapaDerivasi from "./mengapa-derivasi.json";
import sekilasKalkulusSekuen from "./sekilas-kalkulus-sekuen.json";
import sekilasDeduksiAlami from "./sekilas-deduksi-alami.json";
import sekilasTablo from "./sekilas-tablo.json";
import sekilasDerivasiAksiomatik from "./sekilas-derivasi-aksiomatik.json";
import aturanDanDerivasiSekuen from "./aturan-dan-derivasi-sekuen.json";
import aturanPerakitSekuen from "./aturan-perakit-sekuen.json";
import aturanStrukturalSekuen from "./aturan-struktural-sekuen.json";
import derivasiSekuen from "./derivasi-sekuen.json";
import contohDerivasiSekuen from "./contoh-derivasi-sekuen.json";
import gagasanTeoriBuktiSekuen from "./gagasan-teori-bukti-sekuen.json";
import keterturunanDanKonsistensiSekuen from "./keterturunan-dan-konsistensi-sekuen.json";
import keterturunanDanPerakitSekuen from "./keterturunan-dan-perakit-sekuen.json";
import kesehatanSekuen from "./kesehatan-sekuen.json";
import aturanDanDerivasiDeduksiAlami from "./aturan-dan-derivasi-deduksi-alami.json";
import aturanPerakitDeduksiAlami from "./aturan-perakit-deduksi-alami.json";
import derivasiDeduksiAlami from "./derivasi-deduksi-alami.json";
import contohDerivasiDeduksiAlami from "./contoh-derivasi-deduksi-alami.json";
import gagasanTeoriBuktiDeduksiAlami from "./gagasan-teori-bukti-deduksi-alami.json";
import keterturunanDanKonsistensiDeduksiAlami from "./keterturunan-dan-konsistensi-deduksi-alami.json";
import keterturunanDanPerakitDeduksiAlami from "./keterturunan-dan-perakit-deduksi-alami.json";
import kesehatanDeduksiAlami from "./kesehatan-deduksi-alami.json";
import aturanDanTablo from "./aturan-dan-tablo.json";
import aturanPerakitTablo from "./aturan-perakit-tablo.json";
import bentukTablo from "./bentuk-tablo.json";
import contohTablo from "./contoh-tablo.json";
import gagasanTeoriBuktiTablo from "./gagasan-teori-bukti-tablo.json";
import keterturunanDanKonsistensiTablo from "./keterturunan-dan-konsistensi-tablo.json";
import keterturunanDanPerakitTablo from "./keterturunan-dan-perakit-tablo.json";
import kesehatanTablo from "./kesehatan-tablo.json";
import aturanDanDerivasiAksiomatik from "./aturan-dan-derivasi-aksiomatik.json";
import aksiomaPerakitAksiomatik from "./aksioma-perakit-aksiomatik.json";
import contohDerivasiAksiomatik from "./contoh-derivasi-aksiomatik.json";
import gagasanTeoriBuktiAksiomatik from "./gagasan-teori-bukti-aksiomatik.json";
import teoremaDeduksiAksiomatik from "./teorema-deduksi-aksiomatik.json";
import keterturunanDanKonsistensiAksiomatik from "./keterturunan-dan-konsistensi-aksiomatik.json";
import keterturunanDanPerakitAksiomatik from "./keterturunan-dan-perakit-aksiomatik.json";
import kesehatanAksiomatik from "./kesehatan-aksiomatik.json";
import menujuKelengkapan from "./menuju-kelengkapan.json";
import rangkaBuktiKelengkapan from "./rangka-bukti-kelengkapan.json";
import himpunanKonsistenLengkap from "./himpunan-konsisten-lengkap.json";
import lemaLindenbaum from "./lema-lindenbaum.json";
import membangunModelProposisi from "./membangun-model-proposisi.json";
import teoremaKelengkapanProposisi from "./teorema-kelengkapan-proposisi.json";
import teoremaKekompakanProposisi from "./teorema-kekompakan-proposisi.json";
import buktiLangsungKekompakanProposisi from "./bukti-langsung-kekompakan-proposisi.json";

/** Contents-page wording for the Logika Proposisional sections. */
export const PROPOSITION_TOPIC_CARDS: Record<string, TopicCards> = {
  "bahasa-proposisi": bahasaProposisi,
  "formula-proposisi": formulaProposisi,
  "prasyarat-formula": prasyaratFormula,
  "barisan-pembentukan": barisanPembentukan,
  "valuasi-dan-keterpenuhan": valuasiDanKeterpenuhan,
  "gagasan-semantik": gagasanSemantik,
  "mengapa-derivasi": mengapaDerivasi,
  "sekilas-kalkulus-sekuen": sekilasKalkulusSekuen,
  "sekilas-deduksi-alami": sekilasDeduksiAlami,
  "sekilas-tablo": sekilasTablo,
  "sekilas-derivasi-aksiomatik": sekilasDerivasiAksiomatik,
  "aturan-dan-derivasi-sekuen": aturanDanDerivasiSekuen,
  "aturan-perakit-sekuen": aturanPerakitSekuen,
  "aturan-struktural-sekuen": aturanStrukturalSekuen,
  "derivasi-sekuen": derivasiSekuen,
  "contoh-derivasi-sekuen": contohDerivasiSekuen,
  "gagasan-teori-bukti-sekuen": gagasanTeoriBuktiSekuen,
  "keterturunan-dan-konsistensi-sekuen": keterturunanDanKonsistensiSekuen,
  "keterturunan-dan-perakit-sekuen": keterturunanDanPerakitSekuen,
  "kesehatan-sekuen": kesehatanSekuen,
  "aturan-dan-derivasi-deduksi-alami": aturanDanDerivasiDeduksiAlami,
  "aturan-perakit-deduksi-alami": aturanPerakitDeduksiAlami,
  "derivasi-deduksi-alami": derivasiDeduksiAlami,
  "contoh-derivasi-deduksi-alami": contohDerivasiDeduksiAlami,
  "gagasan-teori-bukti-deduksi-alami": gagasanTeoriBuktiDeduksiAlami,
  "keterturunan-dan-konsistensi-deduksi-alami": keterturunanDanKonsistensiDeduksiAlami,
  "keterturunan-dan-perakit-deduksi-alami": keterturunanDanPerakitDeduksiAlami,
  "kesehatan-deduksi-alami": kesehatanDeduksiAlami,
  "aturan-dan-tablo": aturanDanTablo,
  "aturan-perakit-tablo": aturanPerakitTablo,
  "bentuk-tablo": bentukTablo,
  "contoh-tablo": contohTablo,
  "gagasan-teori-bukti-tablo": gagasanTeoriBuktiTablo,
  "keterturunan-dan-konsistensi-tablo": keterturunanDanKonsistensiTablo,
  "keterturunan-dan-perakit-tablo": keterturunanDanPerakitTablo,
  "kesehatan-tablo": kesehatanTablo,
  "aturan-dan-derivasi-aksiomatik": aturanDanDerivasiAksiomatik,
  "aksioma-perakit-aksiomatik": aksiomaPerakitAksiomatik,
  "contoh-derivasi-aksiomatik": contohDerivasiAksiomatik,
  "gagasan-teori-bukti-aksiomatik": gagasanTeoriBuktiAksiomatik,
  "teorema-deduksi-aksiomatik": teoremaDeduksiAksiomatik,
  "keterturunan-dan-konsistensi-aksiomatik": keterturunanDanKonsistensiAksiomatik,
  "keterturunan-dan-perakit-aksiomatik": keterturunanDanPerakitAksiomatik,
  "kesehatan-aksiomatik": kesehatanAksiomatik,
  "menuju-kelengkapan": menujuKelengkapan,
  "rangka-bukti-kelengkapan": rangkaBuktiKelengkapan,
  "himpunan-konsisten-lengkap": himpunanKonsistenLengkap,
  "lema-lindenbaum": lemaLindenbaum,
  "membangun-model-proposisi": membangunModelProposisi,
  "teorema-kelengkapan-proposisi": teoremaKelengkapanProposisi,
  "teorema-kekompakan-proposisi": teoremaKekompakanProposisi,
  "bukti-langsung-kekompakan-proposisi": buktiLangsungKekompakanProposisi,
};
