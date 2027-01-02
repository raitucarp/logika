# Pengembangan

[← Kembali ke README](../README.md)

## Teknologi

- [Next.js](https://nextjs.org/) (App Router) dengan ekspor statis, di-host di GitHub Pages
- [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS v4](https://tailwindcss.com/)
- [three.js](https://threejs.org/), [React Three Fiber](https://r3f.docs.pmnd.rs/), dan [drei](https://drei.docs.pmnd.rs/) untuk permainan, diorama, dan simulasi 3D
- [Remotion](https://www.remotion.dev/) untuk animasi visual
- [KaTeX](https://katex.org/) untuk notasi matematika
- [Dexie](https://dexie.org/) (IndexedDB) dan [Jotai](https://jotai.org/) untuk menyimpan kemajuan belajar di peramban
- [lodash-es](https://lodash.com/) dan [ts-pattern](https://github.com/gvergnaud/ts-pattern) untuk gaya pemrograman fungsional
- [Radix UI](https://www.radix-ui.com/), [Motion](https://motion.dev/), ikon dari [Game Icons](https://game-icons.net/) dan [Phosphor](https://phosphoricons.com/)

## Menjalankan secara lokal

Butuh Node.js 20.9 atau lebih baru untuk menjalankan situs, dan Node.js 24.15 atau lebih baru untuk menjalankan test.

```bash
git clone https://github.com/raitucarp/logika.git
cd logika
npm install
npm run dev
```

Buka `http://localhost:3000`.

| Perintah                                        | Kegunaan                                                                                                                              |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                                   | Server pengembangan                                                                                                                   |
| `npm run build`                                 | Ekspor statis ke folder `out/`                                                                                                        |
| `npm run lint`                                  | ESLint; galat maupun peringatan menggagalkannya                                                                                       |
| `npx prettier --write <berkas>`                 | Merapikan format berkas                                                                                                               |
| `npm run check:lines`                           | Memastikan setiap berkas kode di bawah 150 baris                                                                                      |
| `npm test`                                      | Test unit dan snapshot (Vitest)                                                                                                       |
| `npm run test:e2e`                              | Membangun situs, lalu test end-to-end di Chromium (Playwright)                                                                        |
| `npm run test:e2e:baseline`                     | Mengambil ulang gambar acuan diorama dari kode saat ini                                                                               |
| `npm run build:world`                           | Menggambar ulang peta Benua Nalar                                                                                                     |
| `node scripts/curriculum/build-curriculum.mjs`  | Membangun ulang graf kurikulum dari salinan lokal naskah Open Logic                                                                   |
| `node scripts/gamification/weigh-sections.mjs`  | Menghitung ulang nilai poin setiap bagian (jalankan saat bagian terbit)                                                               |
| `node scripts/brand/render-open-graph.mjs`      | Membuat gambar pratinjau sosial setiap bagian                                                                                         |
| `node scripts/glossary/build-tints.mjs`         | Menghitung warna khas tahap dan bab (jalankan saat bab baru masuk)                                                                    |
| `node scripts/palette/build-stage-palettes.mjs` | Menyurvei palet sampul tiap tahap untuk gradien footer dan memeriksa kontrasnya (jalankan saat sampul berganti atau tahap baru masuk) |
| `node scripts/lint/build-class-baseline.mjs`    | Mencatat ulang kelas Tailwind berulang yang masih tersisa (jalankan setelah menyatukannya ke resep bersama)                           |
| `node scripts/textures/derive-maps.mjs`         | Menurunkan peta tekstur bahan 3D, lalu `shrink-maps.mjs` dan `avif-maps.mjs`                                                          |

Bila `npx tsc --noEmit` baru saja lulus, set `LOGIKA_TYPES_CHECKED=1` sebelum `npm run build` agar build lokal tidak memeriksa tipe dua kali. GitHub Actions tidak memakainya, jadi deploy tetap memeriksa tipe.

Sebelum setiap commit, hook git di `.githooks/` (terpasang lewat `npm install`) memeriksa panjang berkas, ESLint, dan format Prettier berkas baru. Setiap push ke cabang `main` otomatis membangun dan menerbitkan situs ke GitHub Pages.

## Struktur folder

```
src/
  app/          Halaman dan rute
  components/   Komponen antarmuka, bentuk materi, permainan, Kamus, profil, dan lainnya
  data/         Isi materi, katalog bab, permainan, kurikulum, gamifikasi, Kamus, teks antarmuka, dan teks alternatif gambar
  lib/          Utilitas, SEO, poin, jadwal Ulang Ingat, dan analitik
  store/        State global (Jotai)
public/images/  Ilustrasi, ornamen, lencana, tekstur 3D, dan gambar situs
tests/          Test unit (Vitest) dan end-to-end (Playwright)
scripts/        Pemeriksa berkas dan pembuat aset
```

## Panduan menulis kode

- Setiap berkas `.ts`/`.tsx` harus di bawah 150 baris.
- Gaya fungsional: pakai `lodash-es` dan `ts-pattern`, hindari perulangan dan `let`.
- Semua teks yang tampil di layar disimpan di JSON (`src/data/`), bukan di dalam komponen.
- Gaya visual memakai resep [CVA](https://cva.style). Daftar kelas Tailwind yang sama tidak boleh ditulis dua kali: ESLint menolaknya, jadi jadikan satu resep atau konstanta bersama.
- Akhiran baris LF.
