# Kamus Simbol dan Ulang Ingat

[← Kembali ke README](../README.md)

## Kamus Simbol

[Kamus Simbol](https://logika.raitucarp.name/kamus/) mengumpulkan 479 simbol dan 636 istilah dari Bab 1 sampai 48, disusun per tahap lalu per bab. Setiap bab tampil sebagai dek kartu yang dibuka saat dibutuhkan. Pencarian menerima nama Indonesia, nama Inggris, atau simbolnya langsung (misalnya `∩`), dan bab yang punya hasil terbuka sendiri. Tautan `/kamus/#bab-<slug bab>` membuka dek bab itu.

Setiap entri punya halamannya sendiri di `/kamus/<id entri>/`, berisi gambar tinta, simbol, nama, cara baca, padanan Inggris, arti, dan topik yang memperkenalkannya. Ada juga dua bagian tambahan: "Bayangkan Saja", gambaran dari kehidupan sehari-hari, dan "Kisah Kecil", cerita pendek berlatar Nusantara. Di bawahnya tampil kartu terkait serta kartu sebelum dan sesudahnya, yang juga bisa dicapai dengan tombol panah. Kartu terkait hanya memuat entri yang benar-benar berhubungan: yang disebut dalam artinya, yang artinya menyebut entri ini, atau kerabatnya, seperti lawan, pasangan, atau padanannya di bab lain. Entri tidak ikut tampil hanya karena satu topik atau letaknya berdekatan, jadi daftarnya boleh pendek. Setiap kartu membawa warna tipis khas babnya.

Kamus boleh mendahului materinya. Entri dari bab yang belum terbit tetap tampil, dan topiknya bertanda "Akan terbit".

Untuk kontributor, datanya ada di beberapa tempat:

- entri di `src/data/glossary/<bab>.json`, satu berkas per bab (nama berkas boleh menyimpang dari slug babnya bila slug itu memuat singkatan, karena warna bab dicari lewat topiknya);
- kedua bagian tambahan di `src/data/glossary-extras/<bab>.json`;
- bahan kartu terkait di `src/data/glossary-kin.json`: keluarga kerabat (`families`), pasangan yang artinya memakai kata yang sama dalam makna lain (`unrelated`), dan entri yang namanya kata sehari-hari sehingga tidak dibaca sebagai sebutan (`unreadNames`);
- bab yang belum terbit di `src/data/catalog/upcoming-chapters.json`.

Tes memastikan setiap entri punya gambar, kedua bagian tambahan, dan warna bab. Setelah gambar tahap berganti atau bab baru masuk, jalankan `node scripts/glossary/build-tints.mjs`.

## Ulang Ingat

[Ulang Ingat](https://logika.raitucarp.name/ulang-ingat/) adalah latihan harian lima kartu dari simbol dan istilah topik yang sudah kamu mulai. Ingat artinya, buka jawabannya, lalu nilai sendiri. Kartu yang kamu ingat kembali 3, 7, 14, lalu 30 hari kemudian, sedangkan kartu yang terlupa kembali besok. Menuntaskan latihan hari itu memberi 15 poin dan ikut menjaga rangkaian hari. Jadwalnya tersimpan di perangkat.
