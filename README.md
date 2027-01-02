# <img src="src/app/icon.svg" alt="" width="40" height="40" align="top"> Logika

**Ruang belajar penalaran berbahasa Indonesia, dari dasar sampai tingkat lanjut.**

🌐 **[logika.raitucarp.name](https://logika.raitucarp.name)**

![Beranda Logika dalam mode terang: judul "Sebenarnya, apa itu Logika?" di samping peta ilustrasi cabang-cabang logika](docs/images/beranda-terang.webp)

Logika mengajak siapa saja belajar logika formal bersama-sama, mulai dari himpunan dan relasi sampai, nantinya, logika modal, komputabilitas, dan teorema ketidaklengkapan. Setiap bagian materi bisa dipahami lewat banyak jalan: bacaan, cerita, puisi, dialog, animasi, simulasi, dan permainan isometrik 3D. Kemajuan belajar tersimpan di peramban, tanpa akun dan tanpa biaya.

Struktur bab dan landasan matematisnya diadaptasi ke Bahasa Indonesia dari [The Open Logic Text](https://openlogicproject.org/) karya The Open Logic Project (CC BY 4.0).

## Yang bisa kamu temukan

- **394 bagian dalam 48 bab**, dari Teori Himpunan Naif (Bab 1–6), Logika Proposisional (Bab 7–13), Logika Orde Pertama (Bab 14–24), Teori Model (Bab 25–28), Komputabilitas (Bab 29–30), Mesin Turing (Bab 31–32), Ketidaklengkapan (Bab 33–37), Logika Orde Kedua (Bab 38–40), Kalkulus Lambda (Bab 41–44), sampai Logika Banyak Nilai (Bab 45–48). Bab 12 dan 13 terbit sebagai **Pratinjau**: teksnya lengkap, ilustrasinya menyusul. Seluruh Tahap 03, Logika Orde Pertama (Bab 14–24), Tahap 04, Teori Model (Bab 25–28), Tahap 05, Komputabilitas (Bab 29–30), Tahap 06, Mesin Turing (Bab 31–32), Tahap 07, Ketidaklengkapan (Bab 33–37), Tahap 08, Logika Orde Kedua (Bab 38–40), Tahap 09, Kalkulus Lambda (Bab 41–44), dan Tahap 10, Logika Banyak Nilai (Bab 45–48), juga terbit sebagai Pratinjau. Tahap berikutnya sudah tampil di Peta Petualangan dan dibuka satu per satu.
- **Satu bagian, banyak cara memahami**: sampai 17 bentuk per bagian, dari pengantar ringan, cerita, dan puisi sampai simulasi, animasi, dan permainan isometrik berlatar Nusantara.
- **Kamus Simbol**: 1.115 simbol dan istilah dari Bab 1 sampai 48, masing-masing dengan gambar tinta dan halamannya sendiri, ditambah latihan harian **Ulang Ingat**.
- **Gamifikasi**: poin, 100 lencana, gelar, rangkaian hari, kalender belajar, dan Pohon Kemahiran berisi 1.500 kemahiran nyata.
- **Privasi lebih dulu**: aktivitas hanya dicatat setelah diizinkan; bila ditolak, semua materi tetap terbuka.

## Menjalankan secara lokal

Butuh Node.js 20.9 atau lebih baru (Node.js 24.15 untuk menjalankan test).

```bash
git clone https://github.com/raitucarp/logika.git
cd logika
npm install
npm run dev
```

Buka `http://localhost:3000`. Perintah lain yang sering dipakai: `npm run build` (ekspor statis ke `out/`), `npm run lint`, `npm test`, dan `npm run test:e2e`. Daftar lengkapnya ada di [docs/pengembangan.md](docs/pengembangan.md).

Setiap push ke cabang `main` otomatis membangun dan menerbitkan situs ke GitHub Pages.

## Dokumentasi

| Dokumen                                                       | Isi                                                                                 |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| [Materi dan bentuk belajar](docs/materi.md)                   | Daftar bab dan bagian yang terbuka, ke-17 bentuk materi, permainan, dan halaman bab |
| [Kamus Simbol dan Ulang Ingat](docs/kamus-simbol.md)          | Dek per bab, halaman entri, dan jadwal Ulang Ingat                                  |
| [Gamifikasi](docs/gamifikasi.md)                              | Poin, lencana, gelar, Pohon Kemahiran, kalender belajar, dan graf kurikulum         |
| [Izin dan pencatatan aktivitas](docs/privasi-dan-analitik.md) | Kartu izin dan apa yang dicatat                                                     |
| [Tampilan situs](docs/situs.md)                               | Jejak halaman, ikon, teks alternatif gambar, logo, dan Catatan Rilis                |
| [Pengembangan](docs/pengembangan.md)                          | Teknologi, perintah, struktur folder, dan panduan menulis kode                      |
| [Pengujian](docs/pengujian.md)                                | Test unit, end-to-end, dan gambar acuan                                             |

## Ikut belajar dan berkontribusi

Logika dirawat oleh **Ribhararnus Pracutiar ([@raitucarp](https://github.com/raitucarp))**, yang ingin belajar logika bersama, dari dasar sampai tingkat lanjut. Menemukan penjelasan yang membingungkan, salah ketik, atau ide bentuk belajar baru? Silakan buka [issue](https://github.com/raitucarp/logika/issues) atau kirim pull request.

## Dukungan

Jika Logika bermanfaat, Anda bisa mendukung lewat [Saweria](https://saweria.co/raitucarp) agar bab-bab berikutnya hadir lebih cepat dan tetap gratis untuk semua.

<a href="https://saweria.co/raitucarp"><img src="public/images/site/qr-saweria-raitucarp-terang.png" alt="Kode QR Saweria @raitucarp" width="200"></a>

## Lisensi

- **Kode**: [MIT](LICENSE).
- **Materi** (teks, cerita, data topik dan permainan): [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.id), diadaptasi dari [The Open Logic Text](https://openlogicproject.org/) oleh The Open Logic Project (CC BY 4.0).
- **Ilustrasi dan gambar** (ilustrasi topik, gambar Kamus, lencana, ornamen, gambar kelas, tekstur 3D, gambar situs, dan gambar pratinjau sosial): [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.id), untuk semua gambar sejak repositori ini dibuat dan seterusnya. Boleh dibagikan tanpa diubah untuk keperluan nonkomersial dengan menyebut sumbernya; pemakaian komersial, versi yang diubah, atau pemakaian sebagai data latih AI memerlukan izin tertulis. Logo tetap CC BY 4.0.
- **Karya pihak ketiga** (ikon Game Icons CC BY 3.0, fon SIL OFL 1.1, Remotion dengan lisensinya sendiri, kode QR Saweria, dan pustaka npm) tetap memakai lisensinya masing-masing.

Rincian lengkap ada di berkas [LICENSE](LICENSE).
