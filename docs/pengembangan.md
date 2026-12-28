# Pengembangan

[← Kembali ke README](../README.md)

## Teknologi

- [Next.js](https://nextjs.org/) (App Router) dengan ekspor statis, di-host di GitHub Pages
- [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS v4](https://tailwindcss.com/)
- [three.js](https://threejs.org/) untuk permainan isometrik dan simulasi 3D
- [React Three Fiber](https://r3f.docs.pmnd.rs/), [drei](https://drei.docs.pmnd.rs/), [postprocessing](https://react-postprocessing.docs.pmnd.rs/), dan [three-custom-shader-material](https://github.com/FarazzShaikh/THREE-CustomShaderMaterial) untuk adegan 3D baru bergaya Realisme Daluang yang digambar dengan Tinta Daluang (cahaya berpita seperti sapuan kuas, bayangan nila, kontur tinta, serat kertas, mutu menyesuaikan perangkat); adegan lama dipindahkan ke sini bertahap
- [Remotion](https://www.remotion.dev/) untuk animasi visual
- [KaTeX](https://katex.org/) untuk notasi matematika
- [Dexie](https://dexie.org/) (IndexedDB) dan [Jotai](https://jotai.org/) untuk menyimpan kemajuan belajar di peramban
- Layanan statistik kunjungan, lewat satu adaptor, untuk mencatat aktivitas belajar; hanya aktif di alamat situs yang terbit, dan hanya setelah pengunjung memberi izin
- [lodash-es](https://lodash.com/) dan [ts-pattern](https://github.com/gvergnaud/ts-pattern) untuk gaya pemrograman fungsional
- [Radix UI](https://www.radix-ui.com/), [Motion](https://motion.dev/), ikon dari [Game Icons](https://game-icons.net/) dan [Phosphor](https://phosphoricons.com/)

## Menjalankan secara lokal

Butuh Node.js 20.9 atau lebih baru untuk menjalankan situs, dan Node.js 24.15 atau lebih baru untuk menjalankan test (alur terbit otomatis memakai Node.js 24).

```bash
git clone https://github.com/raitucarp/logika.git
cd logika
npm install
npm run dev
```

Buka `http://localhost:3000`.

| Perintah                                       | Kegunaan                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                                  | Server pengembangan                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `npm run build`                                | Ekspor statis ke folder `out/`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `npm run lint`                                 | Pemeriksaan ESLint, termasuk aturan keterbacaan di `eslint/readable-code/` dan gaya fungsional (tanpa `let`, tanpa loop, tanpa ternary bersarang, percabangan dengan `match` dari ts-pattern alih-alih `switch` atau rantai `else if`). Folder di `eslint/strict-folders.mjs` juga memakai aturan ketat yang membaca tipe: komponen yang diekspor tanpa HTML mentah, lodash alih-alih metode bawaan, data tidak diubah di tempat, dan `if` hanya sebagai penjaga. Daftar folder itu terus bertambah sampai mencakup seluruh `src`. Galat maupun peringatan menggagalkannya |
| `npx prettier --write <berkas>`                | Merapikan format berkas sesuai `.prettierrc.json`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `npm run check:lines`                          | Memastikan setiap berkas kode di bawah 150 baris                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `npm test`                                     | Test unit dan snapshot (Vitest) untuk logika poin, lencana, kurikulum, SEO, dan teks LLM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `npm run test:e2e`                             | Membangun situs, lalu test end-to-end di Chromium (Playwright): rute, permainan, diorama, gamifikasi, kamus, SEO, analitik                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `npm run test:e2e:baseline`                    | Membangun situs, lalu mengambil ulang gambar acuan diorama dari kode saat ini                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `npm run build:world`                          | Menggambar ulang peta Benua Nalar dari `src/data/catalog/world.json`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `node scripts/curriculum/build-curriculum.mjs` | Membangun ulang graf kurikulum dari naskah Open Logic di folder `OpenLogic/` (salinan lokal, tidak ikut repo)                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `node scripts/gamification/weigh-sections.mjs` | Menghitung ulang bobot poin setiap bagian dari naskah Open Logic, babak permainan, dan tantangan lab (jalankan setiap kali bagian baru terbit)                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `node scripts/brand/render-open-graph.mjs`     | Membuat gambar pratinjau sosial setiap bagian dari ilustrasi utamanya                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `node scripts/textures/derive-maps.mjs`        | Membuat setiap tekstur lukis di `public/images/tekstur/` menyambung mulus sebagai ubin, lalu menurunkan peta tinggi, normal, dan kekasarannya; beri nama tekstur (`pasir-4 aspal-4`) untuk memproses itu saja                                                                                                                                                                                                                                                                                                                                                              |
| `node scripts/textures/shrink-maps.mjs`        | Membuat salinan ringan 256 px setiap peta ke `public/images/tekstur/peta-kecil/` dan warna rata-rata tiap tekstur; jalankan setelah `derive-maps` agar adegan 3D tampil dalam hitungan detik meski koneksi lambat                                                                                                                                                                                                                                                                                                                                                          |
| `node scripts/textures/avif-maps.mjs`          | Menulis salinan AVIF di samping setiap peta yang dimuat peramban, sekitar sepertiga bobot WebP; jalankan setelah `shrink-maps`. Panggung 3D memuat versi AVIF                                                                                                                                                                                                                                                                                                                                                                                                              |

Sebelum setiap commit, hook git di `.githooks/` memeriksa berkas yang akan di-commit: panjangnya di bawah 150 baris, lolos ESLint, dan untuk berkas baru juga mengikuti format Prettier. GitHub Actions memeriksa panjang berkas dan ESLint sekali lagi sebelum menerbitkan situs.

Setiap push ke cabang `main` otomatis membangun dan menerbitkan situs ke GitHub Pages lewat [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml).

## Struktur folder

```
src/
  app/              Halaman dan rute (beranda, peta, jelajah, kamus, ulang ingat, profil, tentang, bantuan, privasi, ketentuan, lisensi, catatan rilis dan umpan RSS-nya, bab, materi)
  components/
    formats/        Tampilan ke-17 bentuk materi
    games/          Permainan isometrik; engine/ berisi mesin three.js bersama, scene-games.ts menandai permainan yang sudah pindah ke adegan React Three Fiber; HUD di atas permainan berupa kertas daluang tembus pandang tiga tingkat dengan halo huruf dan chip berikon, bernada siang atau malam mengikuti panggungnya (stage-tone.ts), bukan tema situs
    assembly3d/     Diorama Panduan Rakit (three.js)
    home/           Beranda: panorama dan penjelajah topik
    glossary/       Kamus Simbol: pencarian, dek per bab, kartu, dan halaman entri
    review/         Ulang Ingat: sesi harian dan kartu
    chapter/        Halaman bab: kemajuan dan rasi bintang
    three/          Kanvas three.js bersama dan penyiapan shader sebelum gambar pertama
    daluang/        Panggung 3D Realisme Daluang (React Three Fiber): cahaya, suasana, bahan bertekstur lukis, keluarga varian tekstur yang ditebar acak per petak, shader Tinta Daluang, kamera isometrik, pascaproses, tingkat mutu, tekstur yang tajam bertahap (warna rata-rata → salinan ringan → peta penuh di mutu Kuat, baru diminta setelah semua salinan ringan tiba; semua peta dimuat sebagai AVIF)
    style-sheet/    Lembar gaya di /lembar-gaya: logo dalam semua versinya, diorama uji sudut kampung kota dengan saklar uji gaya per pilar (ramp tinta, tepi kertas, cahaya cerita, garis tinta, bayangan nila), dan contoh bahan, untuk dinilai sebelum permainan dibangun ulang
    game-kit/       Bahan bersama permainan 3D: goods/ (model prosedural tiap barang, dari pala berfuli sampai angka tinta, beserta piktogramnya) dan hud/ (rumus berwarna dengan ikon di samping tiap anggota, dipakai tag dunia dan Papan gudang), dan sound/ (bunyi kayu yang disintesis langsung, tanpa rekaman, dengan sakelar Bunyi yang diingat antar kunjungan); ikon dibaca dari atlas lembar ikon 8 × 8, dengan gambar cadangan selama selnya belum dilukis
    games/harbour/  Dermaga Rempah dalam React Three Fiber: diorama yang sama dengan /lembar-gaya/dermaga melebar untuk dua sampai enam gudang; peti terbuka memperlihatkan isinya (urutan dan ulangan terlihat), melompat di sabuk, terbang melengkung ke pintu gudang atau kapal, terpental saat salah, tercebur bila sampai di ujung sabuk; rak di atas pintu memajang contoh isi gudang; dua kuli bereaksi pada kiriman; peti diam berlabel chip ikon, papan nama gudang berlabel rumus berwarna, kapal berikon perahu; label lain saling menghindar dan menjauhi panel, dengan popover rinci saat disorot atau dipilih; peti terpilih terangkat dengan bingkai emas berdenyut sementara peti lain meredup; Papan gudang yang bisa dilipat melengkapinya dan di ponsel memuat rincian peti terpilih; di ponsel kamera mendekat ke sabuk peti dan dermaga bisa digeser ke samping; setiap pilihan dan kiriman berbunyi ketukan kayu (benar naik, salah berdebam, tercebur berdebur); airnya bergerak (gelombang kecil, riak tinta yang hanyut dan timbul-tenggelam); mode gelap menjadikannya malam dengan lentera menyala serta pantulan bulan dan lentera di air (daluang/DaluangNight berlaku untuk semua adegan daluang). play/ berisi logika murni (antrean tenang, sabuk bergerak, kirim, kembalikan, satukan gudang kembar, tombol)
    skilltree/sample/ Contoh kanvas Pohon Kemahiran di /lembar-gaya/pohon: tiga tingkat zoom (bagian, bab, kemahiran) dengan kalimat "Sekarang kamu bisa …" per bagian, tautan yang dibundel per sumber dan berbelok hanya di ruang antarbaris, label berukuran tetap di layar, dan satu kolom di ponsel; untuk dinilai sebelum pohon di Profil diganti
    profile/        Profil: lencana, gelar, kalender belajar, dan pohon kemahiran
    document/       Halaman bacaan biasa: Bantuan, Privasi, Ketentuan, Sumber & Lisensi
    privacy/        Izin mencatat aktivitas: kartu kecil dan pilihan di halaman Privasi
    ...             Komponen antarmuka lain (peta, footer, dll.)
  data/
    catalog/        Daftar bagian, bab, bentuk materi, dan rute peta
    topics/         Isi setiap bagian materi (JSON + skema)
    games/          Babak dan teks setiap permainan
    curriculum/     Graf prasyarat bab hasil skrip + lapisan kurasinya; skills/ berisi kemahiran setiap bab
    gamification/   Lencana, gelar, dan metadatanya
    glossary/       Simbol dan istilah Kamus Simbol, satu berkas per bab
    glossary-extras/ Bagian "Bayangkan Saja" dan "Kisah Kecil" setiap entri, satu berkas per bab
    copy/           Seluruh teks antarmuka
    image-alts/     Teks alternatif (alt) setiap ilustrasi, satu berkas per folder gambar
  lib/              Utilitas, SEO, logika poin, jadwal Ulang Ingat, penguasaan kurikulum, kepemilikan kemahiran, dan analitik
  store/            State global (Jotai)
public/images/      Ilustrasi setiap bagian, ornamen setiap bab, lencana, tekstur bahan 3D, dan gambar situs
public/og/          Gambar pratinjau sosial per bagian
tests/unit/         Test unit dan snapshot (Vitest)
tests/e2e/          Test end-to-end di peramban (Playwright)
scripts/            Pemeriksa panjang berkas, pembuat ikon/gambar OG, generator peta, dan pembangun graf kurikulum
```

## Panduan menulis kode

- Setiap berkas `.ts`/`.tsx` harus di bawah 150 baris. Pre-commit hook di `.githooks/` memeriksanya otomatis (`npm install` memasangnya).
- Gaya fungsional: pakai `lodash-es` dan `ts-pattern`, hindari perulangan dengan `push`.
- Semua teks yang tampil di layar disimpan di JSON (`src/data/`), bukan di dalam komponen.
- Gaya visual memakai resep [CVA](https://cva.style) di berkas `*.styles.ts` di samping komponennya.
- Akhiran baris LF.
