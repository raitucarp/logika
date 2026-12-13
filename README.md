# Logika

**Ruang belajar penalaran berbahasa Indonesia, dari dasar sampai tingkat lanjut.**

🌐 **[logika.raitucarp.name](https://logika.raitucarp.name)**

Logika mengajak siapa saja belajar logika formal bersama-sama, mulai dari himpunan dan relasi sampai, nantinya, logika modal, komputabilitas, dan teorema ketidaklengkapan. Setiap bagian materi bisa dipahami lewat banyak jalan: bacaan, cerita, puisi, dialog, animasi, simulasi, dan permainan isometrik 3D. Kemajuan belajar tersimpan di peramban, tanpa akun dan tanpa biaya.

Struktur bab dan landasan matematisnya diadaptasi ke Bahasa Indonesia dari [The Open Logic Text](https://openlogicproject.org/) karya The Open Logic Project (CC BY 4.0).

## Materi yang sudah terbuka

**Teori Himpunan Naif**

| Bab | Bagian |
|---|---|
| 1. Himpunan | Ekstensionalitas · Himpunan Bagian dan Himpunan Kuasa · Beberapa Himpunan Penting · Gabungan dan Irisan · Pasangan Terurut dan Produk Kartesius · Paradoks Russell |
| 2. Relasi | Relasi sebagai Himpunan · Renungan Filosofis tentang Relasi · Sifat-Sifat Khusus Relasi · Relasi Ekuivalensi · Urutan · Graf · Pohon · Operasi pada Relasi |
| 3–6 | Fungsi, Ukuran Himpunan, Aritmetisasi, Ketakhinggaan: segera hadir |

Bagian-bagian berikutnya (Logika Proposisional, Logika Orde Pertama, Teori Model, Komputabilitas, dan seterusnya) sudah tampil di Peta Petualangan dan akan dibuka satu per satu.

## Satu bagian, tujuh belas cara memahami

Setiap bagian materi disajikan dalam 17 bentuk. Pilih yang paling cocok, atau tempuh semuanya:

| Kelompok | Bentuk |
|---|---|
| Pengantar | Pengantar Ringan · Utas Santai |
| Kisah | Cerita Pendek · Dongeng Bergambar · Puisi · Aliran Pikiran · Lirik & Nada |
| Renungan | Ayat Renungan · Bincang Sokrates · Untaian Singkat · Bayangan Terpandu |
| Eksperimen | Ruang Main & Simulasi · Panduan Rakit · Animasi Visual · Permainan Isometrik |
| Rujukan | Tanya Jawab · Bacaan Lengkap |

Setiap bagian juga punya permainan isometriknya sendiri dengan latar Nusantara, misalnya Dermaga (ekstensionalitas), Candi (himpunan bagian), Subak (gabungan dan irisan), Cermin (paradoks Russell), Rempah (graf), dan Beringin (pohon). Poin, lencana, dan Pohon Kemahiran mencatat perjalanan belajar Anda.

## Teknologi

- [Next.js](https://nextjs.org/) (App Router) dengan ekspor statis, di-host di GitHub Pages
- [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS v4](https://tailwindcss.com/)
- [three.js](https://threejs.org/) untuk permainan isometrik dan simulasi 3D
- [Remotion](https://www.remotion.dev/) untuk animasi visual
- [KaTeX](https://katex.org/) untuk notasi matematika
- [Dexie](https://dexie.org/) (IndexedDB) dan [Jotai](https://jotai.org/) untuk menyimpan kemajuan belajar di peramban
- [lodash-es](https://lodash.com/) dan [ts-pattern](https://github.com/gvergnaud/ts-pattern) untuk gaya pemrograman fungsional
- [Radix UI](https://www.radix-ui.com/), [Framer Motion](https://motion.dev/), ikon dari [Game Icons](https://game-icons.net/), [Phosphor](https://phosphoricons.com/), dan [Lucide](https://lucide.dev/)

## Menjalankan secara lokal

Butuh Node.js 20.9 atau lebih baru (alur terbit otomatis memakai Node.js 22).

```bash
git clone https://github.com/raitucarp/logika.git
cd logika
npm install
npm run dev
```

Buka `http://localhost:3000`.

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm run build` | Ekspor statis ke folder `out/` |
| `npm run lint` | Pemeriksaan ESLint |
| `npm run check:lines` | Memastikan setiap berkas kode di bawah 150 baris |
| `npm run build:world` | Menggambar ulang peta Benua Nalar dari `src/data/catalog/world.json` |

Setiap push ke cabang `main` otomatis membangun dan menerbitkan situs ke GitHub Pages lewat [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

## Struktur folder

```
src/
  app/              Halaman dan rute (beranda, peta, jelajah, profil, tentang, materi)
  components/
    formats/        Tampilan ke-17 bentuk materi
    games/          Permainan isometrik; engine/ berisi mesin three.js bersama
    ...             Komponen antarmuka lain (peta, pohon kemahiran, footer, dll.)
  data/
    catalog/        Daftar bagian, bab, bentuk materi, dan rute peta
    topics/         Isi setiap bagian materi (JSON + skema)
    games/          Babak dan teks setiap permainan
    copy/           Seluruh teks antarmuka
  lib/              Utilitas, SEO, dan logika poin
  store/            State global (Jotai)
public/images/      Ilustrasi setiap bagian, lencana, dan gambar situs
scripts/            Pemeriksa panjang berkas, pembuat ikon/gambar OG, dan generator peta
```

## Panduan menulis kode

- Setiap berkas `.ts`/`.tsx` harus di bawah 150 baris. Pre-commit hook di `.githooks/` memeriksanya otomatis (`npm install` memasangnya).
- Gaya fungsional: pakai `lodash-es` dan `ts-pattern`, hindari perulangan dengan `push`.
- Semua teks yang tampil di layar disimpan di JSON (`src/data/`), bukan di dalam komponen.
- Gaya visual memakai resep [CVA](https://cva.style) di berkas `*.styles.ts` di samping komponennya.
- Akhiran baris LF.

## Ikut belajar dan berkontribusi

Logika dirawat oleh **Ribhararnus Pracutiar ([@raitucarp](https://github.com/raitucarp))**, yang ingin belajar logika bersama, dari dasar sampai tingkat lanjut. Menemukan penjelasan yang membingungkan, salah ketik, atau ide bentuk belajar baru? Silakan buka [issue](https://github.com/raitucarp/logika/issues) atau kirim pull request.

## Dukungan

Jika Logika bermanfaat, Anda bisa mendukung lewat [Saweria](https://saweria.co/raitucarp) agar bab-bab berikutnya hadir lebih cepat dan tetap gratis untuk semua.

<a href="https://saweria.co/raitucarp"><img src="public/images/site/qr-saweria-raitucarp.png" alt="Kode QR Saweria @raitucarp" width="180"></a>

## Lisensi

- **Kode**: [MIT](LICENSE).
- **Materi** (teks, cerita, data topik dan permainan, ilustrasi): [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.id), diadaptasi dari [The Open Logic Text](https://openlogicproject.org/) oleh The Open Logic Project (CC BY 4.0).
- **Karya pihak ketiga** (ikon Game Icons CC BY 3.0, fon SIL OFL 1.1, Remotion dengan lisensinya sendiri, kode QR Saweria, dan pustaka npm) tetap memakai lisensinya masing-masing.

Rincian lengkap ada di berkas [LICENSE](LICENSE).
