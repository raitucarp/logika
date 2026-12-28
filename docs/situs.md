# Tampilan dan bobot situs

[← Kembali ke README](../README.md)

## Jejak halaman dan ikon

Jejak halaman (breadcrumb) di bab, topik, dan ke-17 bentuk materi selalu berakhir dengan judul asli halaman yang sedang dibuka, misalnya "Candi Seribu Pintu", bukan "Permainan". Jejak di layar dan jejak yang dibaca mesin pencari diambil dari satu sumber, `src/lib/seo/page-crumbs.ts`, sehingga keduanya selalu sama. Setiap tautan di header, menu ponsel, dan footer membawa ikon halaman tujuannya, dan satu halaman memakai ikon yang sama di mana pun (`src/components/navigation/route-looks.ts`).

## Bobot halaman

Setiap halaman situs statis membawa datanya sendiri, jadi bobotnya dijaga. Halaman satu bentuk materi hanya menerima teks bentuk itu beserta identitas topiknya (`topicFor` di `src/data/schema/topic-for-format.ts`); TypeScript menolak bentuk yang membaca teks bentuk lain. Footer sengaja tetap lengkap: setiap bab yang terbit beserta semua topiknya, lalu bab yang akan terbit. Saran halaman 404 diambil dari `/petunjuk-halaman.json` hanya ketika pembaca benar-benar tiba di alamat yang tidak ada. Indeks Kamus mengirim kartu tanpa ringkasan topik, dan teks pencariannya disusun di peramban.

Setiap bentuk materi diunduh hanya saat dibuka. Simulasi, animasi, diorama, dan permainan tidak ikut terunduh di halaman lain, dan simulasi setiap bab terpisah dari bab lain. Halaman cerita atau puisi kini mengunduh sekitar 0,6 MB skrip terkompresi, turun dari 1,3 MB. Diorama, simulasi, dan papan permainan menyiapkan semua shader-nya sebelum gambar pertama, sehingga tidak ada lagi jeda beku saat model atau babak baru muncul.

## Teks alternatif gambar

Setiap ilustrasi punya teks alternatif (`alt`) di `src/data/image-alts/<folder>.json`; folder bersarang memakai `--`, misalnya `ornaments--relasi.json`. Setiap teks berisi dua bagian: apa yang tampak di gambar, lalu perannya dalam konsep tempat gambar itu dipakai (analogi apa yang ia gambarkan). Pembaca layar membacakan keduanya, dan mesin pencari memahami gambar dari teks yang sama. Teks tidak diawali "Gambar" atau "Ilustrasi", tanpa LaTeX, dan panjangnya 30–300 karakter. Gambar yang murni hiasan, seperti latar kaki halaman dan lapisan panorama beranda, tetap `alt=""`; panorama beranda dijelaskan sekali sebagai satu gambar utuh. Tes `tests/unit/lib/image-alts.test.ts` gagal bila ada gambar baru tanpa teks alternatif atau teks untuk gambar yang sudah dihapus.

## Logo

Logo Logika adalah tanda ∴ (maka) dari tiga tetes tinta di atas daluang: dua premis di bawah, satu kesimpulan di atas. Tanda ini milik semua cabang logika, bukan hanya teori himpunan. Versi terang bertinta nila dan soga di atas kertas; versi gelap bertinta kertas dan emas di atas nila tua, dan favicon SVG berganti sendiri mengikuti mode perangkat. Untuk 16 piksel tanda ini digambar ulang di kisi piksel. Sumbernya ada di `scripts/brand/`, dan `node scripts/brand/render-icons.mjs` membuat ulang favicon, ikon Apple, dan ikon aplikasi (termasuk versi maskable) darinya.

## Catatan Rilis

Halaman [Catatan Rilis](https://logika.raitucarp.name/catatan-rilis/) mencatat apa yang baru pada setiap hari rilis, dimulai dari yang terbaru: bab, permainan, alat belajar, dan tampilan, beserta apa yang sekarang bisa kamu lakukan. Isinya ditulis tangan di `src/data/copy/release-notes.json`, dan setiap entri menyebut hash pendek commit utamanya. Tes memeriksa urutan tanggal, tautan ke halaman yang memang ada, dan, pada salinan repositori yang lengkap, bahwa setiap commit memang dibuat pada hari rilisnya. Umpan RSS tersedia di [`/catatan-rilis/feed.xml`](https://logika.raitucarp.name/catatan-rilis/feed.xml).
