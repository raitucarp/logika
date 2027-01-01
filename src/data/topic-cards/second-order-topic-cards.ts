import type { TopicCards } from "./topic-card-types";
import mengapaOrdeKedua from "./mengapa-orde-kedua.json";
import termDanFormulaOrdeKedua from "./term-dan-formula-orde-kedua.json";
import pemenuhanOrdeKedua from "./pemenuhan-orde-kedua.json";
import gagasanSemantikOrdeKedua from "./gagasan-semantik-orde-kedua.json";
import dayaUngkapOrdeKedua from "./daya-ungkap-orde-kedua.json";
import domainTakhinggaDanTercacah from "./domain-takhingga-dan-tercacah.json";
import mengapaMetateoriOrdeKedua from "./mengapa-metateori-orde-kedua.json";
import aritmetikaOrdeKedua from "./aritmetika-orde-kedua.json";
import ordeKeduaTakTeraksiomakan from "./orde-kedua-tak-teraksiomakan.json";
import ordeKeduaTakKompak from "./orde-kedua-tak-kompak.json";
import lowenheimSkolemGagal from "./lowenheim-skolem-gagal.json";
import mengapaOrdeKeduaDanHimpunan from "./mengapa-orde-kedua-dan-himpunan.json";
import membandingkanHimpunanOrdeKedua from "./membandingkan-himpunan-orde-kedua.json";
import kardinalitasOrdeKedua from "./kardinalitas-orde-kedua.json";
import dayaKontinumOrdeKedua from "./daya-kontinum-orde-kedua.json";

/** Contents-page wording for the Logika Orde Kedua sections. */
export const SECOND_ORDER_TOPIC_CARDS: Record<string, TopicCards> = {
  "mengapa-orde-kedua": mengapaOrdeKedua,
  "term-dan-formula-orde-kedua": termDanFormulaOrdeKedua,
  "pemenuhan-orde-kedua": pemenuhanOrdeKedua,
  "gagasan-semantik-orde-kedua": gagasanSemantikOrdeKedua,
  "daya-ungkap-orde-kedua": dayaUngkapOrdeKedua,
  "domain-takhingga-dan-tercacah": domainTakhinggaDanTercacah,
  "mengapa-metateori-orde-kedua": mengapaMetateoriOrdeKedua,
  "aritmetika-orde-kedua": aritmetikaOrdeKedua,
  "orde-kedua-tak-teraksiomakan": ordeKeduaTakTeraksiomakan,
  "orde-kedua-tak-kompak": ordeKeduaTakKompak,
  "lowenheim-skolem-gagal": lowenheimSkolemGagal,
  "mengapa-orde-kedua-dan-himpunan": mengapaOrdeKeduaDanHimpunan,
  "membandingkan-himpunan-orde-kedua": membandingkanHimpunanOrdeKedua,
  "kardinalitas-orde-kedua": kardinalitasOrdeKedua,
  "daya-kontinum-orde-kedua": dayaKontinumOrdeKedua,
};
