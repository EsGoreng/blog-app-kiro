# Design Document: Book Tracker & Blog

## Overview

Book Tracker & Blog adalah aplikasi web **pure frontend** yang berjalan sepenuhnya di sisi klien (browser). Tidak ada backend server, tidak ada API eksternal — semua data disimpan di `localStorage` browser pengguna.

Aplikasi terdiri dari dua modul utama:
- **Book Tracker** — melacak daftar buku dengan status, rating, dan catatan pribadi.
- **Blog** — menulis dan mengelola postingan blog pribadi.

### Tujuan Desain

- Sederhana dan ringan: tidak ada dependensi framework berat.
- Responsif: berfungsi di desktop (≥1024px) dan mobile (<768px).
- Modular: setiap modul (Book Tracker, Blog, Storage) dapat dikembangkan secara independen.
- Dapat diuji: logika bisnis dipisahkan dari DOM manipulation.

### Teknologi

| Aspek | Pilihan |
|---|---|
| Bahasa | JavaScript (ES6+) vanilla |
| Markup | HTML5 |
| Styling | CSS3 (custom properties, flexbox, grid) |
| Persistensi | `localStorage` browser |
| Testing | Vitest (unit & property-based) |
| PBT Library | `fast-check` |
| Build Tool | Vite (opsional, untuk dev server & bundling) |

---

## Architecture

Aplikasi menggunakan arsitektur **MVC-lite** yang diimplementasikan secara manual tanpa framework:

```
┌─────────────────────────────────────────────────────────┐
│                        Browser                          │
│                                                         │
│  ┌──────────────┐    ┌──────────────┐                   │
│  │  Book Tracker│    │     Blog     │  ← Views (HTML)   │
│  │     View     │    │     View     │                   │
│  └──────┬───────┘    └──────┬───────┘                   │
│         │                  │                            │
│  ┌──────▼───────┐    ┌──────▼───────┐                   │
│  │  BookTracker │    │     Blog     │  ← Controllers    │
│  │  Controller  │    │  Controller  │                   │
│  └──────┬───────┘    └──────┬───────┘                   │
│         │                  │                            │
│  ┌──────▼──────────────────▼───────┐                    │
│  │          Storage Service        │  ← Model/Storage   │
│  │         (localStorage)          │                    │
│  └─────────────────────────────────┘                    │
│                                                         │
│  ┌─────────────────────────────────┐                    │
│  │         Router (Hash-based)     │  ← Navigation      │
│  └─────────────────────────────────┘                    │
└─────────────────────────────────────────────────────────┘
```

### Alur Data

1. Pengguna berinteraksi dengan **View** (klik tombol, isi form).
2. **Controller** menangkap event, memvalidasi input, dan memanggil **Storage Service**.
3. **Storage Service** membaca/menulis ke `localStorage` dan mengembalikan data.
4. **Controller** meneruskan data ke **View** untuk di-render ulang.

### Navigasi

Navigasi menggunakan **hash-based routing** (`window.location.hash`) agar tidak memerlukan server-side routing:
- `#/books` → halaman Book Tracker
- `#/blog` → halaman Blog
- `#/blog/:id` → halaman detail postingan

---

## Components and Interfaces

### 1. Router

```javascript
// router.js
class Router {
  constructor(routes) // { '#/books': BookTrackerPage, '#/blog': BlogPage, ... }
  navigate(hash)      // Navigasi programatik
  init()              // Pasang listener hashchange, render halaman awal
}
```

### 2. Storage Service

Satu-satunya komponen yang berinteraksi langsung dengan `localStorage`.

```javascript
// storage.js
class StorageService {
  // Books
  getBooks()                    // → Book[]
  saveBook(book)                // → Book (dengan id yang di-generate)
  updateBook(id, updates)       // → Book | null
  deleteBook(id)                // → boolean

  // Posts
  getPosts()                    // → Post[]
  savePost(post)                // → Post (dengan id dan timestamps)
  updatePost(id, updates)       // → Post | null
  deletePost(id)                // → boolean

  // Utility
  isAvailable()                 // → boolean (cek ketersediaan localStorage)
  _read(key)                    // → any (private: JSON.parse dari localStorage)
  _write(key, data)             // → void (private: JSON.stringify ke localStorage)
}
```

**Storage Keys:**
- `book_tracker_books` → array of Book objects
- `book_tracker_posts` → array of Post objects

### 3. Validator

Modul pure function untuk validasi input, terpisah dari UI.

```javascript
// validator.js
const Validator = {
  validateBook(data)   // → { valid: boolean, errors: string[] }
  validatePost(data)   // → { valid: boolean, errors: string[] }
  isValidRating(n)     // → boolean (1 ≤ n ≤ 5, integer)
  isValidStatus(s)     // → boolean (salah satu dari tiga nilai valid)
  isNonEmpty(s)        // → boolean (bukan string kosong/whitespace)
}
```

### 4. BookTracker Controller

```javascript
// bookTrackerController.js
class BookTrackerController {
  constructor(storageService, view)
  loadBooks()                   // Ambil dari storage, render ke view
  addBook(formData)             // Validasi → simpan → render ulang
  editBook(id, formData)        // Validasi → update → render ulang
  deleteBook(id)                // Konfirmasi → hapus → render ulang
  filterBooks(status, query)    // Filter in-memory → render subset
  getStats()                    // → { total, inginDibaca, sedangDibaca, sudahDibaca }
}
```

### 5. Blog Controller

```javascript
// blogController.js
class BlogController {
  constructor(storageService, view)
  loadPosts()                   // Ambil dari storage (sorted by date desc), render
  addPost(formData)             // Validasi → simpan → render ulang
  editPost(id, formData)        // Validasi → update (updatedAt) → render ulang
  deletePost(id)                // Konfirmasi → hapus → render ulang
  getPostById(id)               // → Post | null
}
```

### 6. View Helpers

```javascript
// ui.js
const UI = {
  renderBookList(books, container)
  renderBookForm(book, container)   // null = form kosong (tambah baru)
  renderBookStats(stats, container)
  renderPostList(posts, container)
  renderPostForm(post, container)   // null = form kosong (tambah baru)
  renderPostDetail(post, container)
  showConfirmDialog(message)        // → Promise<boolean>
  showValidationError(errors, container)
  showWarning(message, container)
  highlightNavLink(hash)
}
```

---

## Data Models

### Book

```typescript
interface Book {
  id: string;           // UUID v4 yang di-generate saat pembuatan
  title: string;        // Wajib, non-empty
  author: string;       // Wajib, non-empty
  status: BookStatus;   // Wajib
  rating?: number;      // Opsional, integer 1–5
  notes?: string;       // Opsional, maks 500 karakter
  createdAt: string;    // ISO 8601 timestamp
  updatedAt: string;    // ISO 8601 timestamp
}

type BookStatus = 'ingin-dibaca' | 'sedang-dibaca' | 'sudah-dibaca';
```

### Post

```typescript
interface Post {
  id: string;           // UUID v4 yang di-generate saat pembuatan
  title: string;        // Wajib, non-empty
  content: string;      // Wajib, non-empty
  createdAt: string;    // ISO 8601 timestamp (tidak berubah setelah dibuat)
  updatedAt: string;    // ISO 8601 timestamp (diperbarui setiap edit)
}
```

### Contoh Data di localStorage

```json
// key: "book_tracker_books"
[
  {
    "id": "a1b2c3d4-...",
    "title": "Laskar Pelangi",
    "author": "Andrea Hirata",
    "status": "sudah-dibaca",
    "rating": 5,
    "notes": "Buku yang sangat menginspirasi.",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
]

// key: "book_tracker_posts"
[
  {
    "id": "e5f6g7h8-...",
    "title": "Ulasan: Laskar Pelangi",
    "content": "Buku ini menceritakan...",
    "createdAt": "2024-01-16T08:00:00.000Z",
    "updatedAt": "2024-01-16T08:00:00.000Z"
  }
]
```

### ID Generation

ID di-generate menggunakan `crypto.randomUUID()` (tersedia di semua browser modern). Fallback menggunakan timestamp + random string jika tidak tersedia.

```javascript
function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
```

---


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Round-trip penyimpanan buku

*For any* data buku yang valid (judul non-empty, penulis non-empty, status valid), menyimpan buku ke StorageService kemudian mengambil kembali daftar buku harus menghasilkan daftar yang mengandung buku tersebut dengan semua field yang identik.

**Validates: Requirements 1.2, 1.4, 8.1, 8.3**

---

### Property 2: Validasi input kosong/whitespace ditolak

*For any* string yang terdiri sepenuhnya dari whitespace (atau string kosong), fungsi `Validator.isNonEmpty` harus mengembalikan `false`, dan `Validator.validateBook` / `Validator.validatePost` harus mengembalikan `valid: false` ketika field wajib berisi string tersebut.

**Validates: Requirements 1.3, 6.3**

---

### Property 3: Validasi status buku

*For any* string yang bukan salah satu dari `'ingin-dibaca'`, `'sedang-dibaca'`, `'sudah-dibaca'`, fungsi `Validator.isValidStatus` harus mengembalikan `false`. Sebaliknya, ketiga nilai tersebut harus selalu diterima.

**Validates: Requirements 1.5**

---

### Property 4: Update buku mempertahankan identitas dan memperbarui data

*For any* buku yang tersimpan dan *any* set perubahan valid (judul, penulis, status, rating, catatan), memanggil `StorageService.updateBook(id, updates)` harus menghasilkan buku dengan `id` yang sama tetapi field yang diperbarui sesuai `updates`, dan buku tersebut harus dapat diambil kembali dari storage.

**Validates: Requirements 2.1, 2.2**

---

### Property 5: Hapus buku menghilangkan dari storage

*For any* buku yang tersimpan, setelah memanggil `StorageService.deleteBook(id)`, memanggil `StorageService.getBooks()` tidak boleh mengandung buku dengan `id` tersebut.

**Validates: Requirements 2.4**

---

### Property 6: Membatalkan hapus mempertahankan data

*For any* koleksi buku atau postingan, jika operasi hapus dibatalkan (tidak dikonfirmasi), maka `StorageService.getBooks()` / `StorageService.getPosts()` harus mengembalikan koleksi yang identik dengan sebelum operasi hapus dimulai.

**Validates: Requirements 2.5, 7.5**

---

### Property 7: Filter status mengembalikan subset yang benar

*For any* koleksi buku dengan berbagai status dan *any* nilai filter status yang valid, fungsi filter harus mengembalikan hanya buku-buku yang `status`-nya sama persis dengan nilai filter. Tidak ada buku dengan status berbeda yang boleh muncul dalam hasil.

**Validates: Requirements 3.2**

---

### Property 8: Pencarian teks bersifat case-insensitive dan mencakup judul dan penulis

*For any* koleksi buku dan *any* query pencarian non-empty, semua buku dalam hasil pencarian harus memiliki `title` atau `author` yang mengandung query tersebut (setelah keduanya dikonversi ke lowercase). Tidak ada buku yang tidak mengandung query yang boleh muncul dalam hasil.

**Validates: Requirements 3.4**

---

### Property 9: Validasi rating — hanya integer 1–5 yang diterima

*For any* nilai numerik di luar rentang [1, 5] (termasuk 0, 6, bilangan negatif, bilangan desimal, NaN), `Validator.isValidRating` harus mengembalikan `false`. Untuk setiap integer dari 1 hingga 5 inklusif, fungsi tersebut harus mengembalikan `true`.

**Validates: Requirements 4.3, 4.4**

---

### Property 10: Validasi catatan — string lebih dari 500 karakter ditolak

*For any* string dengan panjang lebih dari 500 karakter, `Validator.validateBook` harus mengembalikan `valid: false` dengan pesan error yang relevan. Untuk string dengan panjang 0–500 karakter, field catatan harus diterima.

**Validates: Requirements 4.5**

---

### Property 11: Akurasi statistik buku

*For any* koleksi buku, `BookTrackerController.getStats()` harus mengembalikan objek di mana:
- `total` sama dengan panjang array buku
- `inginDibaca` sama dengan jumlah buku dengan `status === 'ingin-dibaca'`
- `sedangDibaca` sama dengan jumlah buku dengan `status === 'sedang-dibaca'`
- `sudahDibaca` sama dengan jumlah buku dengan `status === 'sudah-dibaca'`
- `inginDibaca + sedangDibaca + sudahDibaca === total`

**Validates: Requirements 5.1, 5.2, 5.3**

---

### Property 12: Round-trip penyimpanan postingan

*For any* data postingan yang valid (judul non-empty, konten non-empty), menyimpan postingan ke StorageService kemudian mengambil kembali daftar postingan harus menghasilkan daftar yang mengandung postingan tersebut dengan semua field yang identik, termasuk `createdAt` yang tidak berubah.

**Validates: Requirements 6.2, 8.2, 8.3**

---

### Property 13: Daftar postingan terurut descending berdasarkan tanggal

*For any* koleksi postingan dengan berbagai `createdAt`, daftar yang dikembalikan oleh `BlogController.loadPosts()` harus terurut sehingga `posts[i].createdAt >= posts[i+1].createdAt` untuk semua indeks `i` yang valid.

**Validates: Requirements 6.4**

---

### Property 14: Update postingan memperbarui `updatedAt` tanpa mengubah `createdAt`

*For any* postingan yang tersimpan dan *any* perubahan valid (judul atau konten baru), setelah memanggil `StorageService.updatePost(id, updates)`:
- `createdAt` harus identik dengan nilai sebelum update
- `updatedAt` harus lebih besar atau sama dengan `updatedAt` sebelumnya
- Field yang diperbarui harus mencerminkan nilai baru

**Validates: Requirements 7.2**

---

### Property 15: Hapus postingan menghilangkan dari storage

*For any* postingan yang tersimpan, setelah memanggil `StorageService.deletePost(id)`, memanggil `StorageService.getPosts()` tidak boleh mengandung postingan dengan `id` tersebut.

**Validates: Requirements 7.4**

---

## Error Handling

### Strategi Penanganan Error

| Skenario | Penanganan |
|---|---|
| `localStorage` tidak tersedia | Tampilkan banner peringatan; aplikasi tetap berjalan (data tidak persisten) |
| `localStorage` penuh (QuotaExceededError) | Tampilkan pesan error spesifik; data tidak disimpan |
| Data korup di `localStorage` (JSON parse error) | Reset ke array kosong; log error ke console |
| ID tidak ditemukan saat update/delete | Kembalikan `null`/`false`; tampilkan pesan error ke pengguna |
| Input tidak valid | Tampilkan pesan validasi inline; jangan simpan data |

### Implementasi Error Handling di StorageService

```javascript
class StorageService {
  isAvailable() {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      return false;
    }
  }

  _read(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error(`[StorageService] Gagal membaca key "${key}":`, e);
      return []; // Fallback ke array kosong jika data korup
    }
  }

  _write(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      if (e.name === 'QuotaExceededError') {
        throw new Error('Penyimpanan browser penuh. Hapus beberapa data untuk melanjutkan.');
      }
      throw e;
    }
  }
}
```

### Pesan Error yang Ditampilkan ke Pengguna

- **Judul kosong**: "Judul buku tidak boleh kosong."
- **Penulis kosong**: "Nama penulis tidak boleh kosong."
- **Rating tidak valid**: "Rating harus berupa angka antara 1 dan 5."
- **Catatan terlalu panjang**: "Catatan tidak boleh melebihi 500 karakter."
- **Judul postingan kosong**: "Judul postingan tidak boleh kosong."
- **Konten postingan kosong**: "Konten postingan tidak boleh kosong."
- **localStorage tidak tersedia**: "⚠️ Browser Anda tidak mendukung penyimpanan lokal. Data tidak akan tersimpan setelah halaman ditutup."
- **Storage penuh**: "❌ Penyimpanan browser penuh. Hapus beberapa data untuk melanjutkan."

---

## Testing Strategy

### Pendekatan Pengujian Ganda

Pengujian menggunakan dua pendekatan yang saling melengkapi:

1. **Unit Tests** — Vitest: menguji contoh spesifik, edge case, dan kondisi error.
2. **Property-Based Tests** — Vitest + `fast-check`: menguji properti universal di seluruh input yang di-generate secara acak.

### Konfigurasi

```bash
# Install dependencies
npm install --save-dev vitest fast-check

# Jalankan tests (single run)
npx vitest --run

# Jalankan tests dengan coverage
npx vitest --run --coverage
```

```javascript
// vitest.config.js
import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    environment: 'jsdom', // Simulasi browser environment
    globals: true,
  },
});
```

### Struktur File Test

```
src/
  __tests__/
    validator.test.js          # Unit + property tests untuk Validator
    storageService.test.js     # Unit + property tests untuk StorageService
    bookTrackerController.test.js  # Unit + property tests untuk BookTracker
    blogController.test.js     # Unit + property tests untuk Blog
    ui.test.js                 # Unit tests untuk UI helpers
    router.test.js             # Unit tests untuk Router
```

### Property-Based Tests (fast-check)

Setiap property test harus:
- Menjalankan minimum **100 iterasi** (default fast-check)
- Diberi tag komentar yang mereferensikan property di design document
- Menggunakan arbitrary generators yang sesuai

```javascript
import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { Validator } from '../validator.js';

describe('Validator', () => {
  // Feature: book-tracker-blog, Property 2: Validasi input kosong/whitespace ditolak
  it('menolak semua string whitespace sebagai input wajib', () => {
    fc.assert(
      fc.property(
        fc.stringMatching(/^\s*$/), // Generate string whitespace-only
        (whitespaceStr) => {
          expect(Validator.isNonEmpty(whitespaceStr)).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: book-tracker-blog, Property 9: Validasi rating — hanya integer 1–5 yang diterima
  it('menerima hanya integer 1-5 sebagai rating valid', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 5 }),
        (validRating) => {
          expect(Validator.isValidRating(validRating)).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('menolak semua nilai di luar rentang 1-5 sebagai rating', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.integer({ max: 0 }),
          fc.integer({ min: 6 }),
          fc.float().filter(n => !Number.isInteger(n))
        ),
        (invalidRating) => {
          expect(Validator.isValidRating(invalidRating)).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

### Unit Tests (Contoh)

```javascript
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { StorageService } from '../storageService.js';

describe('StorageService', () => {
  let storage;

  beforeEach(() => {
    localStorage.clear();
    storage = new StorageService();
  });

  // Feature: book-tracker-blog, Property 1: Round-trip penyimpanan buku
  it('menyimpan dan mengambil kembali buku dengan data identik', () => {
    fc.assert(
      fc.property(
        fc.record({
          title: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
          author: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
          status: fc.constantFrom('ingin-dibaca', 'sedang-dibaca', 'sudah-dibaca'),
        }),
        (bookData) => {
          const saved = storage.saveBook(bookData);
          const books = storage.getBooks();
          const found = books.find(b => b.id === saved.id);
          expect(found).toBeDefined();
          expect(found.title).toBe(bookData.title);
          expect(found.author).toBe(bookData.author);
          expect(found.status).toBe(bookData.status);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Requirement 8.4: localStorage tidak tersedia
  it('mendeteksi ketidaktersediaan localStorage', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    const freshStorage = new StorageService();
    expect(freshStorage.isAvailable()).toBe(false);
  });
});
```

### Cakupan Test per Modul

| Modul | Unit Tests | Property Tests |
|---|---|---|
| `Validator` | Edge cases validasi | Properties 2, 3, 9, 10 |
| `StorageService` | CRUD operations, error handling | Properties 1, 4, 5, 6, 12, 15 |
| `BookTrackerController` | Filter, search, stats | Properties 7, 8, 11 |
| `BlogController` | Sort, CRUD | Properties 13, 14 |
| `Router` | Navigation, hash routing | Example tests |
| `UI` | Rendering, form population | Example tests |

### Test untuk Requirement Non-Property

Requirement yang tidak cocok untuk property-based testing diuji dengan example-based tests:

- **9.4 (Responsivitas)**: Diuji secara manual atau dengan visual regression tools (Playwright/Storybook) — di luar scope unit testing.
- **UI rendering checks** (1.1, 2.3, 3.1, 3.3, 4.1, 4.2, 6.1, 7.3, 9.1, 9.2, 9.3): Diuji dengan jsdom + Vitest, memverifikasi keberadaan elemen DOM yang diharapkan.
- **8.4 (localStorage tidak tersedia)**: Diuji dengan mock `localStorage`.
