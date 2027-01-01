import type { TopicCards } from "./topic-card-types";
import latarSejarahKetaklengkapan from "./latar-sejarah-ketaklengkapan.json";
import definisiDasarKetaklengkapan from "./definisi-dasar-ketaklengkapan.json";
import sekilasHasilKetaklengkapan from "./sekilas-hasil-ketaklengkapan.json";
import ketakterputusanDanKetaklengkapan from "./ketakterputusan-dan-ketaklengkapan.json";
import mengapaAritmetisasi from "./mengapa-aritmetisasi.json";
import menyandikanSimbol from "./menyandikan-simbol.json";
import menyandikanTerm from "./menyandikan-term.json";
import menyandikanFormula from "./menyandikan-formula.json";
import substitusiTersandi from "./substitusi-tersandi.json";
import derivasiSekuenTersandi from "./derivasi-sekuen-tersandi.json";
import deduksiAlamiTersandi from "./deduksi-alami-tersandi.json";
import derivasiAksiomatikTersandi from "./derivasi-aksiomatik-tersandi.json";
import mengapaKeterwakilan from "./mengapa-keterwakilan.json";
import terwakiliBerartiTerhitung from "./terwakili-berarti-terhitung.json";
import lemaFungsiBeta from "./lema-fungsi-beta.json";
import meniruRekursiPrimitif from "./meniru-rekursi-primitif.json";
import fungsiDasarTerwakili from "./fungsi-dasar-terwakili.json";
import komposisiTerwakili from "./komposisi-terwakili.json";
import minimisasiTeraturTerwakili from "./minimisasi-teratur-terwakili.json";
import fungsiTerhitungTerwakili from "./fungsi-terhitung-terwakili.json";
import mewakiliRelasi from "./mewakili-relasi.json";
import ketakterputusanAritmetikaRobinson from "./ketakterputusan-aritmetika-robinson.json";
import kelengkapanSigmaSatu from "./kelengkapan-sigma-satu.json";
import mengapaTeoriDanKomputabilitas from "./mengapa-teori-dan-komputabilitas.json";
import aritmetikaRobinsonTercacahLengkap from "./aritmetika-robinson-tercacah-lengkap.json";
import perluasanKonsistenOmegaAritmetikaRobinson from "./perluasan-konsisten-omega-aritmetika-robinson.json";
import perluasanKonsistenAritmetikaRobinson from "./perluasan-konsisten-aritmetika-robinson.json";
import teoriTeraksiomakan from "./teori-teraksiomakan.json";
import teoriLengkapTerputuskan from "./teori-lengkap-terputuskan.json";
import aritmetikaRobinsonTanpaPerluasanLengkap from "./aritmetika-robinson-tanpa-perluasan-lengkap.json";
import ketakterpisahanTerhitung from "./ketakterpisahan-terhitung.json";
import teoriKonsistenDenganAritmetikaRobinson from "./teori-konsisten-dengan-aritmetika-robinson.json";
import teoriPenafsirAritmetikaRobinson from "./teori-penafsir-aritmetika-robinson.json";
import mengapaKetaklengkapanKeterbuktian from "./mengapa-ketaklengkapan-keterbuktian.json";
import lemaTitikTetap from "./lema-titik-tetap.json";
import teoremaKetaklengkapanPertama from "./teorema-ketaklengkapan-pertama.json";
import teoremaRosser from "./teorema-rosser.json";
import makalahAsliGodel from "./makalah-asli-godel.json";
import syaratKeterturunanAritmetikaPeano from "./syarat-keterturunan-aritmetika-peano.json";
import teoremaKetaklengkapanKedua from "./teorema-ketaklengkapan-kedua.json";
import teoremaLob from "./teorema-lob.json";
import ketakterdefinisianKebenaran from "./ketakterdefinisian-kebenaran.json";

/** Contents-page wording for the Ketidaklengkapan sections. */
export const INCOMPLETENESS_TOPIC_CARDS: Record<string, TopicCards> = {
  "latar-sejarah-ketaklengkapan": latarSejarahKetaklengkapan,
  "definisi-dasar-ketaklengkapan": definisiDasarKetaklengkapan,
  "sekilas-hasil-ketaklengkapan": sekilasHasilKetaklengkapan,
  "ketakterputusan-dan-ketaklengkapan": ketakterputusanDanKetaklengkapan,
  "mengapa-aritmetisasi": mengapaAritmetisasi,
  "menyandikan-simbol": menyandikanSimbol,
  "menyandikan-term": menyandikanTerm,
  "menyandikan-formula": menyandikanFormula,
  "substitusi-tersandi": substitusiTersandi,
  "derivasi-sekuen-tersandi": derivasiSekuenTersandi,
  "deduksi-alami-tersandi": deduksiAlamiTersandi,
  "derivasi-aksiomatik-tersandi": derivasiAksiomatikTersandi,
  "mengapa-keterwakilan": mengapaKeterwakilan,
  "terwakili-berarti-terhitung": terwakiliBerartiTerhitung,
  "lema-fungsi-beta": lemaFungsiBeta,
  "meniru-rekursi-primitif": meniruRekursiPrimitif,
  "fungsi-dasar-terwakili": fungsiDasarTerwakili,
  "komposisi-terwakili": komposisiTerwakili,
  "minimisasi-teratur-terwakili": minimisasiTeraturTerwakili,
  "fungsi-terhitung-terwakili": fungsiTerhitungTerwakili,
  "mewakili-relasi": mewakiliRelasi,
  "ketakterputusan-aritmetika-robinson": ketakterputusanAritmetikaRobinson,
  "kelengkapan-sigma-satu": kelengkapanSigmaSatu,
  "mengapa-teori-dan-komputabilitas": mengapaTeoriDanKomputabilitas,
  "aritmetika-robinson-tercacah-lengkap": aritmetikaRobinsonTercacahLengkap,
  "perluasan-konsisten-omega-aritmetika-robinson": perluasanKonsistenOmegaAritmetikaRobinson,
  "perluasan-konsisten-aritmetika-robinson": perluasanKonsistenAritmetikaRobinson,
  "teori-teraksiomakan": teoriTeraksiomakan,
  "teori-lengkap-terputuskan": teoriLengkapTerputuskan,
  "aritmetika-robinson-tanpa-perluasan-lengkap": aritmetikaRobinsonTanpaPerluasanLengkap,
  "ketakterpisahan-terhitung": ketakterpisahanTerhitung,
  "teori-konsisten-dengan-aritmetika-robinson": teoriKonsistenDenganAritmetikaRobinson,
  "teori-penafsir-aritmetika-robinson": teoriPenafsirAritmetikaRobinson,
  "mengapa-ketaklengkapan-keterbuktian": mengapaKetaklengkapanKeterbuktian,
  "lema-titik-tetap": lemaTitikTetap,
  "teorema-ketaklengkapan-pertama": teoremaKetaklengkapanPertama,
  "teorema-rosser": teoremaRosser,
  "makalah-asli-godel": makalahAsliGodel,
  "syarat-keterturunan-aritmetika-peano": syaratKeterturunanAritmetikaPeano,
  "teorema-ketaklengkapan-kedua": teoremaKetaklengkapanKedua,
  "teorema-lob": teoremaLob,
  "ketakterdefinisian-kebenaran": ketakterdefinisianKebenaran,
};
