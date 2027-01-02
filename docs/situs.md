# Tampilan situs

[← Kembali ke README](../README.md)

## Jejak halaman dan ikon

Jejak halaman (breadcrumb) selalu berakhir dengan judul asli halaman yang sedang dibuka, misalnya "Candi Seribu Pintu", bukan "Permainan". Setiap tautan di header, menu ponsel, dan footer membawa ikon halaman tujuannya, dan satu halaman memakai ikon yang sama di mana pun.

## Halaman yang ringan

Setiap halaman hanya membawa isi yang ia tampilkan. Simulasi, animasi, diorama, dan permainan baru diunduh saat dibuka. Footer tetap mendaftar setiap bab yang terbit beserta semua topiknya. Setiap Tahap di footer punya gradien lembutnya sendiri, dipetik dari warna sampul Tahap itu, sehingga batas antartahap mudah dikenali.

## Teks alternatif gambar

Setiap ilustrasi punya teks alternatif yang menceritakan isi gambar sekaligus konsep yang ia gambarkan. Teks ini dibacakan pembaca layar, muncul saat gambar disorot, dan dibaca mesin pencari. Teksnya ada di `src/data/image-alts/`, satu berkas per folder gambar. Tes gagal bila ada gambar baru yang belum punya teks alternatif.

## Logo

Logo Logika adalah tanda ∴ (maka) dari tiga tetes tinta di atas daluang: dua premis di bawah, satu kesimpulan di atas. Versi terang bertinta nila dan soga, versi gelap bertinta kertas dan emas, dan favicon berganti mengikuti mode perangkat. `node scripts/brand/render-icons.mjs` membuat ulang semua ikon dari sumbernya di `scripts/brand/`.

## Catatan Rilis

Halaman [Catatan Rilis](https://logika.raitucarp.name/catatan-rilis/) mencatat apa yang baru pada setiap hari rilis, dimulai dari yang terbaru. Setiap rilis punya halamannya sendiri, misalnya [`/catatan-rilis/2026-12-27/`](https://logika.raitucarp.name/catatan-rilis/2026-12-27/), berisi cerita lengkapnya, apa yang sekarang bisa kamu lakukan, dan daftar commit yang membangunnya, masing-masing tertaut ke GitHub. Umpan RSS tersedia di [`/catatan-rilis/feed.xml`](https://logika.raitucarp.name/catatan-rilis/feed.xml).

Isinya ada di `src/data/copy/release-notes.json`, satu entri per hari:

- `title`: judul pendek bergambar, paling banyak delapan kata, bukan daftar fitur.
- `body`: Markdown sederhana, yaitu paragraf yang dipisah baris kosong, daftar berawalan `- `, `**tebal**`, `*miring*`, `` `kode` ``, dan `[tautan](/alamat/)`. Paragraf pertama tampil sendiri di halaman daftar dan hasil pencarian.
- `items`: kalimat "Sekarang kamu bisa …", satu per butir.
- `commits`: hash pendek dan subjek setiap commit, persis seperti di git.
