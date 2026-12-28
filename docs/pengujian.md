# Pengujian

[← Kembali ke README](../README.md)

- **Test unit dan snapshot** (`tests/unit/`, Vitest): `npm test`. Bila sebuah perubahan memang disengaja, perbarui snapshot dengan `npx vitest run -u`.
- **Test end-to-end** (`tests/e2e/`, Playwright): `npm run test:e2e` membangun situs, lalu memeriksanya di Chromium seperti situs yang terbit: setiap halaman tampil tanpa galat, permainan dan diorama benar-benar tergambar, dan alur gamifikasi berjalan. Untuk memeriksa halaman saja, jalankan `npx playwright test --project=halaman` setelah `npm run build`. Setel `E2E_BASE_URL` untuk menguji server lain.
- **Gambar acuan diorama** disimpan lokal di `.e2e-baselines/`. Ambil acuannya sebelum perubahan dengan `npm run test:e2e:baseline`, lalu bandingkan setelahnya dengan `npm run test:e2e`.
- Variabel lingkungan yang berguna:
  - `E2E_RERUN=1` mengulang tes yang sudah lolos;
  - `E2E_ALL_FORMATS=1` membuka ke-17 format di setiap bagian;
  - `npx playwright test --last-failed --trace on` menelusuri kegagalan.
- Alur terbit otomatis menjalankan lint dan test sebelum membangun situs, lalu memeriksa diorama dan halaman 404 hasil build sebelum terbit.
