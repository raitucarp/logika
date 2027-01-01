# Materi dan bentuk belajar

[← Kembali ke README](../README.md)

## Materi yang sudah terbuka

**Teori Himpunan Naif**

| Bab                           | Bagian                                                                                                                                                                                                               |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Himpunan                   | Ekstensionalitas · Himpunan Bagian dan Himpunan Kuasa · Beberapa Himpunan Penting · Gabungan dan Irisan · Pasangan Terurut dan Produk Kartesius · Paradoks Russell                                                   |
| 2. Relasi                     | Relasi sebagai Himpunan · Renungan Filosofis tentang Relasi · Sifat-Sifat Khusus Relasi · Relasi Ekuivalensi · Urutan · Graf · Pohon · Operasi pada Relasi                                                           |
| 3. Fungsi                     | Domain, Kodomain, dan Jangkauan · Surjeksi, Injeksi, dan Bijeksi · Fungsi sebagai Relasi · Invers Fungsi · Komposisi Fungsi · Fungsi Parsial                                                                         |
| 4. Ukuran Himpunan            | Himpunan Terbilang · Metode Zig-Zag Cantor · Fungsi Pemasangan · Fungsi Pemasangan Alternatif · Himpunan Tak Terbilang · Reduksi · Ekuinumerositas · Teorema Cantor · Teorema Schröder–Bernstein                     |
| 5. Membangun Bilangan         | Dari Bilangan Asli ke Bilangan Bulat · Dari Bilangan Bulat ke Bilangan Rasional · Garis Bilangan Real · Potongan Dedekind · Renungan Filosofis · Gelanggang dan Medan Terurut · Bilangan Real sebagai Barisan Cauchy |
| 6. Tingkat-Tingkat Tak Hingga | Hotel Hilbert · Aljabar Dedekind · Induksi Aritmetis · “Bukti” Dedekind · Bukti Schröder–Bernstein                                                                                                                   |

**Logika Proposisional**

| Bab                     | Bagian                                                                                                                                                                            |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 7. Sintaks dan Semantik | Bahasa Proposisi · Formula Proposisional · Keterbacaan Tunggal dan Substitusi · Barisan Pembentukan · Valuasi dan Keterpenuhan · Tautologi dan Konsekuensi Semantik               |
| 8. Sistem Derivasi      | Mengapa Derivasi · Sekilas Kalkulus Sekuen · Sekilas Deduksi Alami · Sekilas Tablo · Sekilas Derivasi Aksiomatik                                                                  |
| 9. Kalkulus Sekuen      | Aturan dan Derivasi · Aturan Perakit · Aturan Struktural · Derivasi · Contoh Derivasi · Gagasan Teori Bukti · Keterturunan dan Konsistensi · Keterturunan dan Perakit · Kesehatan |
| 10. Deduksi Alami       | Aturan dan Derivasi · Aturan Perakit · Derivasi · Contoh Derivasi · Gagasan Teori Bukti · Keterturunan dan Konsistensi · Keterturunan dan Perakit · Kesehatan                     |
| 11. Tablo               | Aturan dan Tablo · Aturan Perakit · Bentuk Tablo · Contoh Tablo · Gagasan Teori Bukti · Keterturunan dan Konsistensi · Keterturunan dan Perakit · Kesehatan                       |
| 12. Derivasi Aksiomatik | Aturan dan Derivasi · Aksioma dan Aturan · Contoh Derivasi · Gagasan Teori Bukti · Teorema Deduksi · Keterturunan dan Konsistensi · Keterturunan dan Penghubung · Kesehatan       |
| 13. Teorema Kelengkapan | Menuju Kelengkapan · Rangka Bukti · Himpunan Konsisten Lengkap · Lema Lindenbaum · Membangun Valuasi · Teorema Kelengkapan · Teorema Kekompakan · Kekompakan Langsung             |

Total 93 bagian sudah terbuka. Bab 1 sampai 5 hadir dalam 17 bentuk, sedangkan Bab 6 sampai 13 baru dalam 13 bentuk bacaan; bentuk lainnya tampil sebagai "Segera hadir". Bentuk yang masih tertunda dicatat per bagian di `pendingFormats` pada `src/data/catalog/parts.json`.

Bagian yang teksnya sudah lengkap tetapi gambarnya belum selesai bisa terbit sebagai **Pratinjau**. Caranya, beri bagian itu `"pendingImages": true` di `src/data/catalog/parts.json`. Setiap tempat gambarnya lalu menampilkan ilustrasi Tahap dalam warna kelabu dengan tulisan "Ilustrasi menyusul". Kartu dan daftar topiknya memakai lencana "Pratinjau", halamannya diawali pemberitahuan singkat, dan pembaca disapa sekali per Tahap. Hapus tanda itu begitu semua gambar bagian tersebut tersedia; tes akan gagal bila tanda masih terpasang padahal gambarnya sudah lengkap. Saat ini Bab 12 dan 13 terbit sebagai Pratinjau.

Bab 7 sampai 13 menuntaskan tahap kedua, Logika Proposisional. Tahap-tahap berikutnya sudah tampil di Peta Petualangan dan akan dibuka satu per satu.

## Satu bagian, tujuh belas cara memahami

Setiap bagian materi disajikan dalam 17 bentuk. Pilih yang paling cocok, atau tempuh semuanya:

| Kelompok   | Bentuk                                                                       |
| ---------- | ---------------------------------------------------------------------------- |
| Pengantar  | Pengantar Ringan · Utas Santai                                               |
| Kisah      | Cerita Pendek · Dongeng Bergambar · Puisi · Aliran Pikiran · Lirik & Nada    |
| Renungan   | Ayat Renungan · Bincang Sokrates · Untaian Singkat · Bayangan Terpandu       |
| Eksperimen | Ruang Main & Simulasi · Panduan Rakit · Animasi Visual · Permainan Isometrik |
| Rujukan    | Tanya Jawab · Bacaan Lengkap                                                 |

Setiap bagian juga punya permainan isometriknya sendiri dengan latar Nusantara, misalnya Dermaga (ekstensionalitas), Candi (himpunan bagian), Cermin (paradoks Russell), Beringin (pohon), Saman (surjeksi dan injeksi), Kolintang (metode diagonal), Kora-Kora (Schröder–Bernstein), Muncar (bilangan bulat), Limboto (potongan Dedekind), dan Sasando (barisan Cauchy).

## Halaman bab

Setiap bab yang terbit punya halamannya sendiri, misalnya [Himpunan](https://logika.raitucarp.name/teori-himpunan-naif/himpunan/). Isinya ringkasan bab, nilai poinnya, kemajuanmu, dan rasi bintang bab: satu bintang per topik yang makin terang setiap kali satu bentuknya selesai.
