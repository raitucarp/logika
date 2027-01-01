import type { TopicCards } from "./topic-card-types";
import mengapaFungsiRekursif from "./mengapa-fungsi-rekursif.json";
import rekursiPrimitif from "./rekursi-primitif.json";
import komposisiFungsiRekursif from "./komposisi-fungsi-rekursif.json";
import fungsiRekursifPrimitif from "./fungsi-rekursif-primitif.json";
import notasiRekursifPrimitif from "./notasi-rekursif-primitif.json";
import rekursifPrimitifTerhitung from "./rekursif-primitif-terhitung.json";
import contohFungsiRekursifPrimitif from "./contoh-fungsi-rekursif-primitif.json";
import relasiRekursifPrimitif from "./relasi-rekursif-primitif.json";
import minimisasiTerbatas from "./minimisasi-terbatas.json";
import bilanganPrimaRekursif from "./bilangan-prima-rekursif.json";
import barisanRekursif from "./barisan-rekursif.json";
import pohonRekursif from "./pohon-rekursif.json";
import rekursiLainnya from "./rekursi-lainnya.json";
import fungsiTakRekursifPrimitif from "./fungsi-tak-rekursif-primitif.json";
import fungsiRekursifParsial from "./fungsi-rekursif-parsial.json";
import bentukNormalFungsiRekursif from "./bentuk-normal-fungsi-rekursif.json";
import masalahPenghentianRekursif from "./masalah-penghentian-rekursif.json";
import fungsiRekursifUmum from "./fungsi-rekursif-umum.json";
import mengapaTeoriKomputabilitas from "./mengapa-teori-komputabilitas.json";
import menyandikanKomputasi from "./menyandikan-komputasi.json";
import teoremaBentukNormal from "./teorema-bentuk-normal.json";
import teoremaParameterisasi from "./teorema-parameterisasi.json";
import fungsiTerhitungParsialUniversal from "./fungsi-terhitung-parsial-universal.json";
import tiadaFungsiTerhitungUniversal from "./tiada-fungsi-terhitung-universal.json";
import masalahPenghentian from "./masalah-penghentian.json";
import perbandinganParadoksRussell from "./perbandingan-paradoks-russell.json";
import himpunanTerhitung from "./himpunan-terhitung.json";
import himpunanTercacahTerhitung from "./himpunan-tercacah-terhitung.json";
import definisiSetaraHimpunanTercacah from "./definisi-setara-himpunan-tercacah.json";
import himpunanTakTerhitung from "./himpunan-tak-terhitung.json";
import ketertutupanGabunganDanIrisan from "./ketertutupan-gabungan-dan-irisan.json";
import takTertutupTerhadapKomplemen from "./tak-tertutup-terhadap-komplemen.json";
import ketereduksian from "./ketereduksian.json";
import sifatKetereduksian from "./sifat-ketereduksian.json";
import himpunanTercacahLengkap from "./himpunan-tercacah-lengkap.json";
import contohKetereduksian from "./contoh-ketereduksian.json";
import totalitasTakTerputuskan from "./totalitas-tak-terputuskan.json";
import teoremaRice from "./teorema-rice.json";
import teoremaTitikTetap from "./teorema-titik-tetap.json";
import menerapkanTeoremaTitikTetap from "./menerapkan-teorema-titik-tetap.json";
import fungsiYangMerujukDiri from "./fungsi-yang-merujuk-diri.json";

/** Contents-page wording for the Komputabilitas sections. */
export const COMPUTABILITY_TOPIC_CARDS: Record<string, TopicCards> = {
  "mengapa-fungsi-rekursif": mengapaFungsiRekursif,
  "rekursi-primitif": rekursiPrimitif,
  "komposisi-fungsi-rekursif": komposisiFungsiRekursif,
  "fungsi-rekursif-primitif": fungsiRekursifPrimitif,
  "notasi-rekursif-primitif": notasiRekursifPrimitif,
  "rekursif-primitif-terhitung": rekursifPrimitifTerhitung,
  "contoh-fungsi-rekursif-primitif": contohFungsiRekursifPrimitif,
  "relasi-rekursif-primitif": relasiRekursifPrimitif,
  "minimisasi-terbatas": minimisasiTerbatas,
  "bilangan-prima-rekursif": bilanganPrimaRekursif,
  "barisan-rekursif": barisanRekursif,
  "pohon-rekursif": pohonRekursif,
  "rekursi-lainnya": rekursiLainnya,
  "fungsi-tak-rekursif-primitif": fungsiTakRekursifPrimitif,
  "fungsi-rekursif-parsial": fungsiRekursifParsial,
  "bentuk-normal-fungsi-rekursif": bentukNormalFungsiRekursif,
  "masalah-penghentian-rekursif": masalahPenghentianRekursif,
  "fungsi-rekursif-umum": fungsiRekursifUmum,
  "mengapa-teori-komputabilitas": mengapaTeoriKomputabilitas,
  "menyandikan-komputasi": menyandikanKomputasi,
  "teorema-bentuk-normal": teoremaBentukNormal,
  "teorema-parameterisasi": teoremaParameterisasi,
  "fungsi-terhitung-parsial-universal": fungsiTerhitungParsialUniversal,
  "tiada-fungsi-terhitung-universal": tiadaFungsiTerhitungUniversal,
  "masalah-penghentian": masalahPenghentian,
  "perbandingan-paradoks-russell": perbandinganParadoksRussell,
  "himpunan-terhitung": himpunanTerhitung,
  "himpunan-tercacah-terhitung": himpunanTercacahTerhitung,
  "definisi-setara-himpunan-tercacah": definisiSetaraHimpunanTercacah,
  "himpunan-tak-terhitung": himpunanTakTerhitung,
  "ketertutupan-gabungan-dan-irisan": ketertutupanGabunganDanIrisan,
  "tak-tertutup-terhadap-komplemen": takTertutupTerhadapKomplemen,
  ketereduksian,
  "sifat-ketereduksian": sifatKetereduksian,
  "himpunan-tercacah-lengkap": himpunanTercacahLengkap,
  "contoh-ketereduksian": contohKetereduksian,
  "totalitas-tak-terputuskan": totalitasTakTerputuskan,
  "teorema-rice": teoremaRice,
  "teorema-titik-tetap": teoremaTitikTetap,
  "menerapkan-teorema-titik-tetap": menerapkanTeoremaTitikTetap,
  "fungsi-yang-merujuk-diri": fungsiYangMerujukDiri,
};
