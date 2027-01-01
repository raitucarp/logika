import type { TopicCards } from "./topic-card-types";
import redukDanEkspansi from "./reduk-dan-ekspansi.json";
import substruktur from "./substruktur.json";
import luapan from "./luapan.json";
import strukturIsomorfik from "./struktur-isomorfik.json";
import teoriSebuahStruktur from "./teori-sebuah-struktur.json";
import isomorfismeParsial from "./isomorfisme-parsial.json";
import urutanLinearPadat from "./urutan-linear-padat.json";
import mengapaModelAritmetika from "./mengapa-model-aritmetika.json";
import modelStandarAritmetika from "./model-standar-aritmetika.json";
import modelTakStandar from "./model-tak-standar.json";
import modelAritmetikaRobinson from "./model-aritmetika-robinson.json";
import modelAritmetikaPeano from "./model-aritmetika-peano.json";
import modelTerhitung from "./model-terhitung.json";
import mengapaInterpolasi from "./mengapa-interpolasi.json";
import pemisahanKalimat from "./pemisahan-kalimat.json";
import teoremaInterpolasiCraig from "./teorema-interpolasi-craig.json";
import teoremaKeterdefinisian from "./teorema-keterdefinisian.json";
import mengapaLindstrom from "./mengapa-lindstrom.json";
import logikaAbstrak from "./logika-abstrak.json";
import sifatKekompakanDanLowenheimSkolem from "./sifat-kekompakan-dan-lowenheim-skolem.json";
import buktiTeoremaLindstrom from "./bukti-teorema-lindstrom.json";

/** Contents-page wording for the Teori Model sections. */
export const MODEL_THEORY_TOPIC_CARDS: Record<string, TopicCards> = {
  "reduk-dan-ekspansi": redukDanEkspansi,
  substruktur,
  luapan,
  "struktur-isomorfik": strukturIsomorfik,
  "teori-sebuah-struktur": teoriSebuahStruktur,
  "isomorfisme-parsial": isomorfismeParsial,
  "urutan-linear-padat": urutanLinearPadat,
  "mengapa-model-aritmetika": mengapaModelAritmetika,
  "model-standar-aritmetika": modelStandarAritmetika,
  "model-tak-standar": modelTakStandar,
  "model-aritmetika-robinson": modelAritmetikaRobinson,
  "model-aritmetika-peano": modelAritmetikaPeano,
  "model-terhitung": modelTerhitung,
  "mengapa-interpolasi": mengapaInterpolasi,
  "pemisahan-kalimat": pemisahanKalimat,
  "teorema-interpolasi-craig": teoremaInterpolasiCraig,
  "teorema-keterdefinisian": teoremaKeterdefinisian,
  "mengapa-lindstrom": mengapaLindstrom,
  "logika-abstrak": logikaAbstrak,
  "sifat-kekompakan-dan-lowenheim-skolem": sifatKekompakanDanLowenheimSkolem,
  "bukti-teorema-lindstrom": buktiTeoremaLindstrom,
};
