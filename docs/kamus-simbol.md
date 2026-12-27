# Kamus Simbol dan Ulang Ingat

[← Kembali ke README](../README.md)

## Kamus Simbol

### Indeks dan dek per bab

Halaman [Kamus Simbol](https://logika.raitucarp.name/kamus/) mengumpulkan 290 simbol dan 495 istilah dari Bab 1 sampai 32, dikelompokkan per tahap lalu per bab. Setiap bab tampil sebagai dek kartu yang tertutup: kartu teratasnya terlihat dengan dua kartu lain menyembul di belakangnya, beserta nomor bab, jumlah entri, dan jumlah yang topiknya belum terbit. Klik dek untuk membagikan kartunya satu per satu ke kisi (animasinya mati bila pembaca memilih gerak dikurangi), lalu klik lagi atau tekan "Tutup bab" untuk mengumpulkannya. Bab yang tertutup tidak merender kartunya. Deretan tahap menempel di bawah kepala situs, dan tombol "Buka semua" atau "Tutup semua" membuka atau menutup semua dek sekaligus. Pencariannya menerima nama Indonesia, nama Inggris, atau simbolnya langsung (misalnya `∩`): bab yang punya hasil terbuka sendiri dengan jumlah yang cocok, dan bab tanpa hasil disembunyikan. Tautan `/kamus/#bab-<slug bab>` membuka dek bab itu.

### Halaman entri

Setiap entri punya halamannya sendiri di `/kamus/<id entri>/` (785 halaman statis). Halaman itu memuat kartu besar berisi gambar, simbol, nama, cara baca, dan padanan Inggris; artinya; topik yang memperkenalkannya beserta pratinjaunya; dua bagian tambahan, "Bayangkan Saja" (gambaran dari kehidupan sehari-hari) dan "Kisah Kecil" (cerita pendek berlatar Nusantara); hingga enam kartu terkait; serta tombol ke kartu sebelum dan sesudahnya, yang juga bisa dicapai dengan tombol panah kiri dan kanan. Kartu terkait diambil dari entri yang namanya disebut di arti (kecuali kata yang terlalu umum, seperti "dan" atau "himpunan"), lalu entri bertopik sama, lalu tetangga di bab yang sama. Teks kedua bagian tambahan ada di `src/data/glossary-extras/<bab>.json`, dan tes memastikan setiap entri punya keduanya. Tautan lama `/kamus/#<id entri>` dialihkan ke halaman entrinya.

### Rumus panjang

Rumus di kartu besar dan kartu kecil tidak pernah terlipat sembarangan. Lebarnya diperkirakan saat situs dibangun (`src/components/glossary/formula/`), lalu ukuran hurufnya mengikuti lebar bingkai lewat container query, antara batas bawah yang masih terbaca dan ukuran simbol pendek. Rumus yang terlalu panjang dipatahkan sekali, setelah relasi utama atau koma daftar di luar kurung; bila seluruh rumus terbungkus kurung bulat, patahannya setelah "dan" atau "atau" tepat di dalamnya. Kurung kurawal dan pecahan tidak pernah dipatahkan. Kartu kecil menulis rumus panjang dua kali dan memilih lewat lebar bingkainya sendiri: satu baris di kartu lebar (kisi desktop), dua baris di kartu sempit (ponsel). Rumus yang tetap tidak muat memudar di tepi sebelum gambar pojok, dan bentuk utuhnya ada di halaman entri. Gambar pojok ikut membesar mengikuti lebar kartu, dari 48 px di ponsel sampai 96 px di kartu desktop yang lebar.

Rumus di dalam kalimat (arti, Bayangkan Saja, Kisah Kecil) memakai penyorot ringan yang sama dengan halaman materi. Rumus yang terlalu rumit baginya, seperti pangkat bertingkat `c^{\mathfrak{M}}` atau indeks pada relasi `\vDash_L`, diserahkan ke KaTeX (`GlossaryRichText.tsx`), yang memang sudah dimuat di halaman Kamus. Tes memastikan setiap rumus yang diserahkan itu terbaca oleh KaTeX tanpa galat. Wadah simbol di halaman entri memotong ke samping tanpa pernah memunculkan scrollbar.

### Bab yang belum terbit dan gambar

Kamus boleh mendahului materinya: bab yang belum terbit dicatat di `src/data/catalog/upcoming-chapters.json`, entrinya tetap tampil, dan nama topiknya di halaman entri tidak bisa diklik, hanya berpratinjau "Akan terbit". Tes memastikan bab keluar dari daftar itu begitu terbit di `parts.json`. Setiap entri memuat gambar tinta berlatar transparan (`public/images/kamus/<id entri>.webp`), dan di mode gelap garis tintanya diberi lingkaran cahaya tipis supaya tetap terbaca. Tes memastikan setiap entri punya gambarnya. Gambar yang sedang dibuat ulang boleh ditahan sementara lewat daftar tertunda di `src/data/glossary-pictures.ts`, dan daftar itu hanya boleh menyusut.

## Ulang Ingat

Halaman [Ulang Ingat](https://logika.raitucarp.name/ulang-ingat/) adalah latihan harian lima kartu. Setiap kartu adalah simbol atau istilah Kamus Simbol dari topik yang sudah kamu mulai. Ingat artinya dulu, buka jawabannya, lalu nilai sendiri. Jadwalnya mengikuti kotak Leitner: kartu yang kamu ingat kembali 3, 7, 14, lalu 30 hari kemudian, sedangkan kartu yang terlupa kembali besok. Menuntaskan latihan hari itu memberi 15 poin sekali sehari dan ikut menjaga rangkaian hari. Jadwal kartu tersimpan di perangkat, seperti kemajuan lainnya.
