# Izin dan pencatatan aktivitas

[← Kembali ke README](../README.md)

- Sebuah kartu kecil di sudut layar menanyakan izin sekali setiap kunjungan, tanpa menutupi bacaan. Jawabannya bisa diubah di halaman [Privasi](https://logika.raitucarp.name/privasi/).
- **Jika diizinkan**, aktivitas belajar dikirim ke layanan statistik kunjungan. Setiap bentuk materi punya keluarga event dan kategorinya sendiri (`story_scroll` pada Cerita Pendek, `song_play` pada Lirik & Nada, `game_level_win` beserta bintang dan skornya pada Permainan), begitu pula poin, lencana, gelar, dan rangkaian hari. Kata yang diketik di kotak pencarian tidak pernah dikirim.
- **Jika ditolak**, tidak ada yang dikirim, kemajuan tidak disimpan, dan seluruh gamifikasi dimatikan. Semua materi tetap terbuka, dan kemajuan lama muncul lagi bila izin diberikan.
- Kartu izin, tombol, dan label status tidak menyebut nama layanan; halaman Privasi menyebutnya dengan jujur. Layanan diatur di satu tempat: datanya (nama, penyedia, tautan kebijakan, ID, awalan cookie) di `src/data/analytics-service.json`, dan caranya berbicara dengan layanan di satu adaptor yang dipilih di `src/lib/analytics/service.ts`. Mengganti layanan tidak mengubah komponen apa pun.
