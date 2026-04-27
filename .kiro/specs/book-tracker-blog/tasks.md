# Implementation Plan: Book Tracker & Blog

## Overview

Implementasi aplikasi web pure frontend Book Tracker & Blog menggunakan Vanilla JavaScript (ES6+), HTML5, dan CSS3. Data disimpan di `localStorage` browser. Arsitektur MVC-lite dengan modul terpisah: Router, StorageService, Validator, BookTrackerController, BlogController, dan UI helpers. Testing menggunakan Vitest + fast-check.

## Tasks

- [x] 1. Setup struktur proyek dan konfigurasi
  - Buat struktur direktori: `src/`, `src/__tests__/`, `public/`
  - Buat `package.json` dengan dependensi: `vitest`, `fast-check`, `vite`, `@vitest/coverage-v8`, `jsdom`
  - Buat `vitest.config.js` dengan environment `jsdom` dan globals `true`
  - Buat `vite.config.js` untuk dev server dan bundling
  - Buat `index.html` sebagai entry point dengan struktur dasar (nav, main container)
  - Buat `src/main.js` sebagai entry point JavaScript
  - _Requirements: 9.1, 9.3_

- [x] 2. Implementasi modul utilitas dan tipe data
  - [x] 2.1 Implementasi fungsi `generateId()` di `src/utils.js`
    - Gunakan `crypto.randomUUID()` dengan fallback timestamp + random string
    - _Requirements: 8.1, 8.2_

  - [x] 2.2 Tulis unit tests untuk `generateId()`
    - Verifikasi format UUID, keunikan antar pemanggilan
    - _Requirements: 8.1, 8.2_

- [x] 3. Implementasi Validator
  - [x] 3.1 Buat `src/validator.js` dengan semua fungsi validasi
    - Implementasi `isNonEmpty(s)` — tolak string kosong dan whitespace-only
    - Implementasi `isValidStatus(s)` — terima hanya tiga nilai status yang valid
    - Implementasi `isValidRating(n)` — terima hanya integer 1–5
    - Implementasi `validateBook(data)` — validasi semua field buku, kembalikan `{ valid, errors }`
    - Implementasi `validatePost(data)` — validasi field postingan, kembalikan `{ valid, errors }`
    - Sertakan pesan error sesuai design (judul kosong, penulis kosong, rating tidak valid, catatan terlalu panjang, dll.)
    - _Requirements: 1.3, 1.5, 4.3, 4.4, 4.5, 6.3_

  - [x] 3.2 Tulis property test untuk `isNonEmpty` (Property 2)
    - **Property 2: Validasi input kosong/whitespace ditolak**
    - **Validates: Requirements 1.3, 6.3**

  - [x] 3.3 Tulis property test untuk `isValidStatus` (Property 3)
    - **Property 3: Validasi status buku**
    - **Validates: Requirements 1.5**

  - [x] 3.4 Tulis property test untuk `isValidRating` (Property 9)
    - **Property 9: Validasi rating — hanya integer 1–5 yang diterima**
    - **Validates: Requirements 4.3, 4.4**

  - [x] 3.5 Tulis property test untuk validasi catatan (Property 10)
    - **Property 10: Validasi catatan — string lebih dari 500 karakter ditolak**
    - **Validates: Requirements 4.5**

  - [x] 3.6 Tulis unit tests untuk `validateBook` dan `validatePost`
    - Uji semua kombinasi field wajib kosong, rating di luar rentang, catatan terlalu panjang
    - _Requirements: 1.3, 4.3, 4.4, 4.5, 6.3_

- [x] 4. Implementasi StorageService
  - [x] 4.1 Buat `src/storageService.js` dengan class `StorageService`
    - Implementasi `isAvailable()` — cek ketersediaan localStorage dengan try/catch
    - Implementasi `_read(key)` — JSON.parse dengan fallback array kosong jika data korup
    - Implementasi `_write(key, data)` — JSON.stringify dengan penanganan `QuotaExceededError`
    - Implementasi `getBooks()`, `saveBook(book)`, `updateBook(id, updates)`, `deleteBook(id)`
    - Implementasi `getPosts()`, `savePost(post)`, `updatePost(id, updates)`, `deletePost(id)`
    - `saveBook` dan `savePost` harus men-generate `id`, `createdAt`, dan `updatedAt` secara otomatis
    - `updateBook` dan `updatePost` harus memperbarui `updatedAt` tanpa mengubah `createdAt`
    - _Requirements: 1.2, 2.2, 2.4, 6.2, 7.2, 7.4, 8.1, 8.2, 8.3, 8.4_

  - [x] 4.2 Tulis property test round-trip penyimpanan buku (Property 1)
    - **Property 1: Round-trip penyimpanan buku**
    - **Validates: Requirements 1.2, 1.4, 8.1, 8.3**

  - [x] 4.3 Tulis property test update buku (Property 4)
    - **Property 4: Update buku mempertahankan identitas dan memperbarui data**
    - **Validates: Requirements 2.1, 2.2**

  - [x] 4.4 Tulis property test hapus buku (Property 5)
    - **Property 5: Hapus buku menghilangkan dari storage**
    - **Validates: Requirements 2.4**

  - [x] 4.5 Tulis property test round-trip penyimpanan postingan (Property 12)
    - **Property 12: Round-trip penyimpanan postingan**
    - **Validates: Requirements 6.2, 8.2, 8.3**

  - [x] 4.6 Tulis property test hapus postingan (Property 15)
    - **Property 15: Hapus postingan menghilangkan dari storage**
    - **Validates: Requirements 7.4**

  - [x] 4.7 Tulis property test update postingan (Property 14)
    - **Property 14: Update postingan memperbarui `updatedAt` tanpa mengubah `createdAt`**
    - **Validates: Requirements 7.2**

  - [x] 4.8 Tulis unit tests untuk StorageService
    - Uji deteksi localStorage tidak tersedia (mock `setItem` throw error)
    - Uji penanganan data korup (mock `getItem` return string tidak valid)
    - Uji `QuotaExceededError` saat `_write`
    - _Requirements: 8.4_

- [x] 5. Checkpoint — Pastikan semua tests lulus
  - Pastikan semua tests lulus, tanyakan kepada pengguna jika ada pertanyaan.

- [x] 6. Implementasi BookTrackerController
  - [x] 6.1 Buat `src/bookTrackerController.js` dengan class `BookTrackerController`
    - Implementasi `loadBooks()` — ambil dari storage, render ke view
    - Implementasi `addBook(formData)` — validasi → simpan → render ulang
    - Implementasi `editBook(id, formData)` — validasi → update → render ulang
    - Implementasi `deleteBook(id)` — tampilkan konfirmasi → hapus → render ulang
    - Implementasi `filterBooks(status, query)` — filter in-memory berdasarkan status dan query teks (case-insensitive, mencakup judul dan penulis)
    - Implementasi `getStats()` — kembalikan `{ total, inginDibaca, sedangDibaca, sudahDibaca }`
    - _Requirements: 1.2, 1.3, 1.4, 2.1, 2.2, 2.3, 2.4, 2.5, 3.2, 3.4, 3.5, 5.1, 5.2, 5.3_

  - [x] 6.2 Tulis property test filter status (Property 7)
    - **Property 7: Filter status mengembalikan subset yang benar**
    - **Validates: Requirements 3.2**

  - [x] 6.3 Tulis property test pencarian teks (Property 8)
    - **Property 8: Pencarian teks bersifat case-insensitive dan mencakup judul dan penulis**
    - **Validates: Requirements 3.4**

  - [x] 6.4 Tulis property test akurasi statistik (Property 11)
    - **Property 11: Akurasi statistik buku**
    - **Validates: Requirements 5.1, 5.2, 5.3**

  - [x] 6.5 Tulis property test membatalkan hapus (Property 6)
    - **Property 6: Membatalkan hapus mempertahankan data**
    - **Validates: Requirements 2.5, 7.5**

  - [x] 6.6 Tulis unit tests untuk BookTrackerController
    - Uji pesan validasi ditampilkan saat field wajib kosong
    - Uji pesan "Tidak ada buku yang ditemukan" saat filter/pencarian tidak cocok
    - Uji statistik diperbarui otomatis setelah tambah/edit/hapus buku
    - _Requirements: 1.3, 3.5, 5.3_

- [x] 7. Implementasi BlogController
  - [x] 7.1 Buat `src/blogController.js` dengan class `BlogController`
    - Implementasi `loadPosts()` — ambil dari storage, urutkan descending berdasarkan `createdAt`, render
    - Implementasi `addPost(formData)` — validasi → simpan → render ulang
    - Implementasi `editPost(id, formData)` — validasi → update (perbarui `updatedAt`) → render ulang
    - Implementasi `deletePost(id)` — tampilkan konfirmasi → hapus → render ulang
    - Implementasi `getPostById(id)` — kembalikan `Post | null`
    - _Requirements: 6.2, 6.3, 6.4, 6.5, 7.1, 7.2, 7.3, 7.4, 7.5_

  - [x] 7.2 Tulis property test urutan postingan (Property 13)
    - **Property 13: Daftar postingan terurut descending berdasarkan tanggal**
    - **Validates: Requirements 6.4**

  - [x] 7.3 Tulis unit tests untuk BlogController
    - Uji pesan validasi ditampilkan saat judul atau konten kosong
    - Uji konfirmasi hapus dan pembatalan hapus
    - Uji detail postingan menampilkan `createdAt` dan `updatedAt`
    - _Requirements: 6.3, 7.3, 7.5_

- [x] 8. Checkpoint — Pastikan semua tests lulus
  - Pastikan semua tests lulus, tanyakan kepada pengguna jika ada pertanyaan.

- [x] 9. Implementasi UI Helpers
  - [x] 9.1 Buat `src/ui.js` dengan objek `UI` dan semua fungsi render
    - Implementasi `renderBookList(books, container)` — render daftar buku dengan judul, penulis, status, tombol edit dan hapus
    - Implementasi `renderBookForm(book, container)` — render form tambah/edit buku (null = form kosong)
    - Implementasi `renderBookStats(stats, container)` — render statistik total, ingin dibaca, sedang dibaca, sudah dibaca
    - Implementasi `renderPostList(posts, container)` — render daftar postingan dengan judul dan tanggal dibuat
    - Implementasi `renderPostForm(post, container)` — render form tambah/edit postingan (null = form kosong)
    - Implementasi `renderPostDetail(post, container)` — render detail postingan dengan judul, konten, tanggal dibuat, tanggal diperbarui
    - Implementasi `showConfirmDialog(message)` — kembalikan `Promise<boolean>` menggunakan dialog konfirmasi
    - Implementasi `showValidationError(errors, container)` — tampilkan pesan validasi inline
    - Implementasi `showWarning(message, container)` — tampilkan banner peringatan
    - Implementasi `highlightNavLink(hash)` — sorot tautan navigasi aktif
    - Tampilkan pesan "Tidak ada buku yang ditemukan" saat daftar buku kosong
    - _Requirements: 1.1, 1.3, 1.4, 2.1, 2.3, 3.1, 3.3, 3.5, 4.1, 4.2, 4.6, 5.1, 5.2, 6.1, 6.3, 6.4, 6.5, 7.1, 7.3, 8.4, 9.1, 9.2_

  - [x] 9.2 Tulis unit tests untuk UI helpers
    - Uji `renderBookList` menghasilkan elemen DOM yang benar (judul, penulis, status, tombol)
    - Uji `renderBookForm` mengisi field dengan data buku yang diberikan
    - Uji `renderBookStats` menampilkan angka yang benar
    - Uji `renderPostList` menampilkan postingan terurut dengan tanggal
    - Uji `renderPostDetail` menampilkan semua field termasuk `updatedAt`
    - Uji `showValidationError` menampilkan semua pesan error
    - Uji `highlightNavLink` menyorot tautan yang benar
    - _Requirements: 1.1, 1.4, 4.6, 5.1, 5.2, 6.4, 6.5, 9.2_

- [x] 10. Implementasi Router
  - [x] 10.1 Buat `src/router.js` dengan class `Router`
    - Implementasi konstruktor yang menerima peta rute `{ '#/books': handler, '#/blog': handler, '#/blog/:id': handler }`
    - Implementasi `navigate(hash)` — navigasi programatik dengan `window.location.hash`
    - Implementasi `init()` — pasang listener `hashchange`, render halaman awal berdasarkan hash saat ini
    - Default ke `#/books` jika hash tidak dikenali atau kosong
    - _Requirements: 9.1, 9.2, 9.3_

  - [x] 10.2 Tulis unit tests untuk Router
    - Uji navigasi ke hash yang valid memanggil handler yang benar
    - Uji default ke `#/books` saat hash kosong atau tidak dikenali
    - Uji `highlightNavLink` dipanggil saat navigasi
    - _Requirements: 9.1, 9.2, 9.3_

- [x] 11. Implementasi CSS dan responsivitas
  - Buat `src/styles.css` dengan CSS custom properties untuk tema warna
  - Implementasi layout navigasi utama (flexbox/grid)
  - Implementasi layout halaman Book Tracker (daftar buku, form, statistik)
  - Implementasi layout halaman Blog (daftar postingan, form, detail)
  - Implementasi responsivitas: desktop (≥1024px) dan mobile (<768px) menggunakan media queries
  - Implementasi styling untuk form, tombol, pesan validasi, dan banner peringatan
  - _Requirements: 9.4_

- [x] 12. Wiring — Integrasi semua komponen di `src/main.js`
  - Import dan inisialisasi `StorageService`
  - Cek ketersediaan localStorage dengan `storageService.isAvailable()`, tampilkan banner peringatan jika tidak tersedia
  - Import dan inisialisasi `BookTrackerController` dan `BlogController` dengan `storageService`
  - Import dan inisialisasi `Router` dengan peta rute yang menghubungkan hash ke controller dan view
  - Pasang event listener untuk form tambah/edit buku, tombol hapus buku, filter status, dan field pencarian
  - Pasang event listener untuk form tambah/edit postingan dan tombol hapus postingan
  - Panggil `router.init()` untuk memulai aplikasi
  - _Requirements: 1.1, 1.2, 2.1, 2.3, 3.1, 3.3, 5.3, 6.1, 6.2, 7.1, 7.3, 8.3, 8.4, 9.1, 9.2, 9.3_

- [x] 13. Checkpoint akhir — Pastikan semua tests lulus
  - Pastikan semua tests lulus, tanyakan kepada pengguna jika ada pertanyaan.

## Notes

- Task yang ditandai `*` bersifat opsional dan dapat dilewati untuk MVP yang lebih cepat
- Setiap task mereferensikan requirement spesifik untuk keterlacakan
- Checkpoint memastikan validasi inkremental di setiap tahap
- Property tests memvalidasi properti kebenaran universal (Properties 1–15 dari design document)
- Unit tests memvalidasi contoh spesifik dan edge case
- Jalankan tests dengan: `npx vitest --run`
