# Requirements Document

## Introduction

Aplikasi frontend **Book Tracker & Blog** adalah aplikasi web sederhana yang memungkinkan pengguna untuk:
1. **Book Tracker** — melacak status buku (sedang dibaca, sudah dibaca, ingin dibaca), memberikan rating, dan menulis catatan pribadi.
2. **Blog** — menulis, mengedit, menghapus, dan membaca postingan blog pribadi.

Aplikasi ini berjalan sepenuhnya di sisi klien (frontend) dengan penyimpanan data lokal (localStorage) sebagai persistensi data, tanpa memerlukan backend server.

---

## Glossary

- **Aplikasi**: Aplikasi web frontend Book Tracker & Blog.
- **Pengguna**: Orang yang menggunakan aplikasi melalui browser.
- **Book_Tracker**: Modul aplikasi yang mengelola daftar dan status buku.
- **Buku**: Entitas yang memiliki judul, penulis, status, rating opsional, dan catatan opsional.
- **Status_Buku**: Salah satu dari tiga nilai: `ingin-dibaca`, `sedang-dibaca`, atau `sudah-dibaca`.
- **Blog**: Modul aplikasi yang mengelola postingan blog.
- **Postingan**: Entitas blog yang memiliki judul, konten, tanggal dibuat, dan tanggal diperbarui.
- **Storage**: Mekanisme penyimpanan data lokal menggunakan localStorage browser.
- **UI**: Antarmuka pengguna (User Interface) aplikasi.

---

## Requirements

### Requirement 1: Manajemen Daftar Buku

**User Story:** Sebagai pengguna, saya ingin menambahkan buku ke daftar saya, sehingga saya dapat melacak buku-buku yang ingin saya baca, sedang saya baca, atau sudah saya baca.

#### Acceptance Criteria

1. THE Book_Tracker SHALL menampilkan form untuk menambahkan buku baru dengan field: judul (wajib), penulis (wajib), dan Status_Buku (wajib).
2. WHEN pengguna mengisi form dan menekan tombol simpan, THE Book_Tracker SHALL menyimpan buku baru ke Storage dan menampilkannya di daftar buku.
3. IF pengguna menekan tombol simpan dengan field judul atau penulis kosong, THEN THE Book_Tracker SHALL menampilkan pesan validasi dan tidak menyimpan data.
4. THE Book_Tracker SHALL menampilkan daftar semua buku yang tersimpan beserta judul, penulis, dan Status_Buku masing-masing.
5. WHEN pengguna memilih Status_Buku pada form, THE Book_Tracker SHALL menerima salah satu dari nilai: `ingin-dibaca`, `sedang-dibaca`, atau `sudah-dibaca`.

---

### Requirement 2: Pembaruan dan Penghapusan Buku

**User Story:** Sebagai pengguna, saya ingin memperbarui status dan menghapus buku dari daftar saya, sehingga daftar buku saya selalu akurat dan terkini.

#### Acceptance Criteria

1. WHEN pengguna memilih buku dari daftar dan menekan tombol edit, THE Book_Tracker SHALL menampilkan form yang terisi dengan data buku tersebut.
2. WHEN pengguna menyimpan perubahan pada form edit, THE Book_Tracker SHALL memperbarui data buku di Storage dan memperbarui tampilan daftar buku.
3. WHEN pengguna menekan tombol hapus pada sebuah buku, THE Book_Tracker SHALL menampilkan konfirmasi penghapusan.
4. WHEN pengguna mengonfirmasi penghapusan, THE Book_Tracker SHALL menghapus buku dari Storage dan menghilangkan buku tersebut dari tampilan daftar.
5. WHEN pengguna membatalkan konfirmasi penghapusan, THE Book_Tracker SHALL membatalkan operasi dan mempertahankan data buku.

---

### Requirement 3: Filter dan Pencarian Buku

**User Story:** Sebagai pengguna, saya ingin memfilter dan mencari buku berdasarkan status atau judul, sehingga saya dapat dengan mudah menemukan buku tertentu dalam daftar saya.

#### Acceptance Criteria

1. THE Book_Tracker SHALL menampilkan opsi filter berdasarkan Status_Buku: `semua`, `ingin-dibaca`, `sedang-dibaca`, dan `sudah-dibaca`.
2. WHEN pengguna memilih filter status, THE Book_Tracker SHALL menampilkan hanya buku-buku dengan Status_Buku yang sesuai.
3. THE Book_Tracker SHALL menampilkan field pencarian teks untuk mencari buku berdasarkan judul atau penulis.
4. WHEN pengguna mengetikkan teks pada field pencarian, THE Book_Tracker SHALL memfilter daftar buku secara real-time dan menampilkan buku yang judulnya atau penulisnya mengandung teks tersebut (tidak case-sensitive).
5. WHEN tidak ada buku yang cocok dengan filter atau pencarian, THE Book_Tracker SHALL menampilkan pesan "Tidak ada buku yang ditemukan".

---

### Requirement 4: Rating dan Catatan Buku

**User Story:** Sebagai pengguna, saya ingin memberikan rating dan menulis catatan untuk buku yang sudah saya baca, sehingga saya dapat mengingat kesan saya terhadap buku tersebut.

#### Acceptance Criteria

1. THE Book_Tracker SHALL menampilkan field rating opsional (skala 1–5) pada form tambah dan edit buku.
2. THE Book_Tracker SHALL menampilkan field catatan opsional (teks bebas, maksimal 500 karakter) pada form tambah dan edit buku.
3. WHEN pengguna menyimpan buku dengan rating, THE Book_Tracker SHALL menyimpan nilai rating sebagai bilangan bulat antara 1 dan 5 inklusif.
4. IF pengguna memasukkan nilai rating di luar rentang 1–5, THEN THE Book_Tracker SHALL menampilkan pesan validasi dan tidak menyimpan data.
5. WHEN pengguna menyimpan buku dengan catatan yang melebihi 500 karakter, THE Book_Tracker SHALL menampilkan pesan validasi dan tidak menyimpan data.
6. THE Book_Tracker SHALL menampilkan rating dan catatan buku pada halaman detail buku.

---

### Requirement 5: Statistik Buku

**User Story:** Sebagai pengguna, saya ingin melihat ringkasan statistik koleksi buku saya, sehingga saya dapat mengetahui progres membaca saya secara keseluruhan.

#### Acceptance Criteria

1. THE Book_Tracker SHALL menampilkan jumlah total buku dalam daftar.
2. THE Book_Tracker SHALL menampilkan jumlah buku untuk setiap Status_Buku secara terpisah.
3. WHEN data buku berubah (ditambah, diperbarui, atau dihapus), THE Book_Tracker SHALL memperbarui tampilan statistik secara otomatis.

---

### Requirement 6: Manajemen Postingan Blog

**User Story:** Sebagai pengguna, saya ingin membuat dan mengelola postingan blog, sehingga saya dapat mendokumentasikan pemikiran dan ulasan buku saya.

#### Acceptance Criteria

1. THE Blog SHALL menampilkan form untuk membuat postingan baru dengan field: judul (wajib) dan konten (wajib).
2. WHEN pengguna mengisi form dan menekan tombol publikasikan, THE Blog SHALL menyimpan postingan baru ke Storage dengan tanggal dibuat dan menampilkannya di daftar postingan.
3. IF pengguna menekan tombol publikasikan dengan field judul atau konten kosong, THEN THE Blog SHALL menampilkan pesan validasi dan tidak menyimpan data.
4. THE Blog SHALL menampilkan daftar semua postingan yang tersimpan beserta judul dan tanggal dibuat, diurutkan dari yang terbaru.
5. WHEN pengguna memilih postingan dari daftar, THE Blog SHALL menampilkan halaman detail postingan dengan judul, konten lengkap, tanggal dibuat, dan tanggal terakhir diperbarui.

---

### Requirement 7: Pengeditan dan Penghapusan Postingan Blog

**User Story:** Sebagai pengguna, saya ingin mengedit dan menghapus postingan blog saya, sehingga saya dapat memperbaiki atau menghapus konten yang sudah tidak relevan.

#### Acceptance Criteria

1. WHEN pengguna menekan tombol edit pada sebuah postingan, THE Blog SHALL menampilkan form yang terisi dengan judul dan konten postingan tersebut.
2. WHEN pengguna menyimpan perubahan pada form edit, THE Blog SHALL memperbarui data postingan di Storage, memperbarui tanggal diperbarui, dan memperbarui tampilan daftar postingan.
3. WHEN pengguna menekan tombol hapus pada sebuah postingan, THE Blog SHALL menampilkan konfirmasi penghapusan.
4. WHEN pengguna mengonfirmasi penghapusan, THE Blog SHALL menghapus postingan dari Storage dan menghilangkan postingan tersebut dari tampilan daftar.
5. WHEN pengguna membatalkan konfirmasi penghapusan, THE Blog SHALL membatalkan operasi dan mempertahankan data postingan.

---

### Requirement 8: Persistensi Data

**User Story:** Sebagai pengguna, saya ingin data buku dan postingan blog saya tersimpan secara permanen di browser, sehingga data tidak hilang ketika saya menutup atau me-refresh halaman.

#### Acceptance Criteria

1. WHEN pengguna menambahkan, memperbarui, atau menghapus buku, THE Storage SHALL menyimpan perubahan ke localStorage browser secara sinkron.
2. WHEN pengguna menambahkan, memperbarui, atau menghapus postingan, THE Storage SHALL menyimpan perubahan ke localStorage browser secara sinkron.
3. WHEN aplikasi dimuat ulang, THE Aplikasi SHALL membaca data dari localStorage dan menampilkan semua buku dan postingan yang tersimpan sebelumnya.
4. IF localStorage tidak tersedia di browser pengguna, THEN THE Aplikasi SHALL menampilkan pesan peringatan bahwa data tidak akan tersimpan secara permanen.

---

### Requirement 9: Navigasi Aplikasi

**User Story:** Sebagai pengguna, saya ingin berpindah antara modul Book Tracker dan Blog dengan mudah, sehingga saya dapat mengakses kedua fitur tanpa kebingungan.

#### Acceptance Criteria

1. THE UI SHALL menampilkan navigasi utama yang memiliki tautan ke halaman Book Tracker dan halaman Blog.
2. WHEN pengguna mengklik tautan navigasi, THE UI SHALL menampilkan halaman yang sesuai dan menyorot tautan navigasi yang aktif.
3. THE UI SHALL menampilkan halaman Book Tracker sebagai halaman default saat aplikasi pertama kali dibuka.
4. THE UI SHALL berfungsi dengan baik pada ukuran layar desktop (lebar ≥ 1024px) dan mobile (lebar < 768px).
