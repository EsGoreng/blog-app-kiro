import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as fc from 'fast-check';
import { BookTrackerController } from '../bookTrackerController.js';
import { StorageService } from '../storageService.js';

// Shared setup: reset localStorage and create fresh instances before each test
let storage;
let controller;
beforeEach(() => {
  localStorage.clear();
  storage = new StorageService();
  controller = new BookTrackerController(storage, null);
});

// ─────────────────────────────────────────────────────────────────────────────
// Task 6.2 — Property 7: Filter status mengembalikan subset yang benar
// Validates: Requirements 3.2
// ─────────────────────────────────────────────────────────────────────────────
describe('BookTrackerController.filterBooks — Property 7: Filter status mengembalikan subset yang benar', () => {
  // Arbitrary untuk menghasilkan buku dengan status acak
  const bookArb = fc.record({
    title: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
    author: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
    status: fc.constantFrom('ingin-dibaca', 'sedang-dibaca', 'sudah-dibaca'),
  });

  const validStatusArb = fc.constantFrom('ingin-dibaca', 'sedang-dibaca', 'sudah-dibaca');

  it('hasil filter hanya mengandung buku dengan status yang sesuai', () => {
    // Feature: book-tracker-blog, Property 7: Filter status mengembalikan subset yang benar
    fc.assert(
      fc.property(
        fc.array(bookArb, { minLength: 0, maxLength: 20 }),
        validStatusArb,
        (booksData, filterStatus) => {
          // Gunakan filterBooks dengan books yang di-inject langsung (pure computation)
          const result = controller.filterBooks(filterStatus, '', booksData);

          // Setiap buku dalam hasil harus memiliki status yang sama persis dengan filter
          for (const book of result) {
            expect(book.status).toBe(filterStatus);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('tidak ada buku dengan status berbeda yang muncul dalam hasil filter', () => {
    // Feature: book-tracker-blog, Property 7: Filter status mengembalikan subset yang benar
    fc.assert(
      fc.property(
        fc.array(bookArb, { minLength: 1, maxLength: 20 }),
        validStatusArb,
        (booksData, filterStatus) => {
          const result = controller.filterBooks(filterStatus, '', booksData);

          // Tidak boleh ada buku dengan status berbeda dari filterStatus
          const wrongStatus = result.filter((book) => book.status !== filterStatus);
          expect(wrongStatus).toHaveLength(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('semua buku yang cocok dengan status filter harus muncul dalam hasil', () => {
    // Feature: book-tracker-blog, Property 7: Filter status mengembalikan subset yang benar
    fc.assert(
      fc.property(
        fc.array(bookArb, { minLength: 0, maxLength: 20 }),
        validStatusArb,
        (booksData, filterStatus) => {
          const result = controller.filterBooks(filterStatus, '', booksData);

          // Hitung buku yang seharusnya cocok
          const expectedCount = booksData.filter((b) => b.status === filterStatus).length;
          expect(result).toHaveLength(expectedCount);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('filter "semua" mengembalikan seluruh koleksi buku tanpa pengurangan', () => {
    // Feature: book-tracker-blog, Property 7: Filter status mengembalikan subset yang benar
    fc.assert(
      fc.property(
        fc.array(bookArb, { minLength: 0, maxLength: 20 }),
        (booksData) => {
          const result = controller.filterBooks('semua', '', booksData);
          expect(result).toHaveLength(booksData.length);
        }
      ),
      { numRuns: 100 }
    );
  });

  // ── Example-based tests ──────────────────────────────────────────────────

  it('mengembalikan hanya buku "ingin-dibaca" saat filter "ingin-dibaca"', () => {
    const books = [
      { title: 'Buku A', author: 'Penulis A', status: 'ingin-dibaca' },
      { title: 'Buku B', author: 'Penulis B', status: 'sedang-dibaca' },
      { title: 'Buku C', author: 'Penulis C', status: 'sudah-dibaca' },
      { title: 'Buku D', author: 'Penulis D', status: 'ingin-dibaca' },
    ];

    const result = controller.filterBooks('ingin-dibaca', '', books);

    expect(result).toHaveLength(2);
    expect(result.every((b) => b.status === 'ingin-dibaca')).toBe(true);
  });

  it('mengembalikan hanya buku "sedang-dibaca" saat filter "sedang-dibaca"', () => {
    const books = [
      { title: 'Buku A', author: 'Penulis A', status: 'ingin-dibaca' },
      { title: 'Buku B', author: 'Penulis B', status: 'sedang-dibaca' },
      { title: 'Buku C', author: 'Penulis C', status: 'sudah-dibaca' },
    ];

    const result = controller.filterBooks('sedang-dibaca', '', books);

    expect(result).toHaveLength(1);
    expect(result[0].status).toBe('sedang-dibaca');
  });

  it('mengembalikan hanya buku "sudah-dibaca" saat filter "sudah-dibaca"', () => {
    const books = [
      { title: 'Buku A', author: 'Penulis A', status: 'ingin-dibaca' },
      { title: 'Buku B', author: 'Penulis B', status: 'sudah-dibaca' },
      { title: 'Buku C', author: 'Penulis C', status: 'sudah-dibaca' },
    ];

    const result = controller.filterBooks('sudah-dibaca', '', books);

    expect(result).toHaveLength(2);
    expect(result.every((b) => b.status === 'sudah-dibaca')).toBe(true);
  });

  it('mengembalikan array kosong jika tidak ada buku yang cocok dengan filter', () => {
    const books = [
      { title: 'Buku A', author: 'Penulis A', status: 'ingin-dibaca' },
      { title: 'Buku B', author: 'Penulis B', status: 'ingin-dibaca' },
    ];

    const result = controller.filterBooks('sudah-dibaca', '', books);

    expect(result).toHaveLength(0);
  });

  it('mengembalikan array kosong jika koleksi buku kosong', () => {
    const result = controller.filterBooks('ingin-dibaca', '', []);
    expect(result).toHaveLength(0);
  });

  it('filter "semua" mengembalikan semua buku dari storage', () => {
    storage.saveBook({ title: 'Buku 1', author: 'Penulis 1', status: 'ingin-dibaca' });
    storage.saveBook({ title: 'Buku 2', author: 'Penulis 2', status: 'sedang-dibaca' });
    storage.saveBook({ title: 'Buku 3', author: 'Penulis 3', status: 'sudah-dibaca' });

    const result = controller.filterBooks('semua', '');

    expect(result).toHaveLength(3);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Task 6.3 — Property 8: Pencarian teks bersifat case-insensitive dan mencakup judul dan penulis
// Validates: Requirements 3.4
// ─────────────────────────────────────────────────────────────────────────────
describe('BookTrackerController.filterBooks — Property 8: Pencarian teks bersifat case-insensitive dan mencakup judul dan penulis', () => {
  // Arbitrary untuk menghasilkan buku dengan judul dan penulis acak
  const bookArb = fc.record({
    title: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
    author: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
    status: fc.constantFrom('ingin-dibaca', 'sedang-dibaca', 'sudah-dibaca'),
  });

  // Arbitrary untuk query non-empty (minimal 1 karakter non-whitespace)
  const nonEmptyQueryArb = fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0);

  it('semua buku dalam hasil pencarian harus memiliki title atau author yang mengandung query (case-insensitive)', () => {
    // Feature: book-tracker-blog, Property 8: Pencarian teks bersifat case-insensitive dan mencakup judul dan penulis
    fc.assert(
      fc.property(
        fc.array(bookArb, { minLength: 0, maxLength: 20 }),
        nonEmptyQueryArb,
        (booksData, query) => {
          const result = controller.filterBooks('semua', query, booksData);
          const lowerQuery = query.trim().toLowerCase();

          // Setiap buku dalam hasil harus mengandung query di title atau author (case-insensitive)
          for (const book of result) {
            const titleMatch = book.title && book.title.toLowerCase().includes(lowerQuery);
            const authorMatch = book.author && book.author.toLowerCase().includes(lowerQuery);
            expect(titleMatch || authorMatch).toBe(true);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('tidak ada buku yang tidak mengandung query yang boleh muncul dalam hasil pencarian', () => {
    // Feature: book-tracker-blog, Property 8: Pencarian teks bersifat case-insensitive dan mencakup judul dan penulis
    fc.assert(
      fc.property(
        fc.array(bookArb, { minLength: 1, maxLength: 20 }),
        nonEmptyQueryArb,
        (booksData, query) => {
          const result = controller.filterBooks('semua', query, booksData);
          const lowerQuery = query.trim().toLowerCase();

          // Tidak boleh ada buku yang tidak cocok dengan query
          const wrongBooks = result.filter((book) => {
            const titleMatch = book.title && book.title.toLowerCase().includes(lowerQuery);
            const authorMatch = book.author && book.author.toLowerCase().includes(lowerQuery);
            return !titleMatch && !authorMatch;
          });
          expect(wrongBooks).toHaveLength(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('pencarian dengan query uppercase harus menemukan buku dengan title/author lowercase', () => {
    // Feature: book-tracker-blog, Property 8: Pencarian teks bersifat case-insensitive dan mencakup judul dan penulis
    fc.assert(
      fc.property(
        fc.array(bookArb, { minLength: 1, maxLength: 20 }),
        nonEmptyQueryArb,
        (booksData, query) => {
          // Hasil pencarian dengan query uppercase harus sama dengan query lowercase
          const resultUpper = controller.filterBooks('semua', query.toUpperCase(), booksData);
          const resultLower = controller.filterBooks('semua', query.toLowerCase(), booksData);

          // Jumlah hasil harus sama (case-insensitive)
          expect(resultUpper).toHaveLength(resultLower.length);
        }
      ),
      { numRuns: 100 }
    );
  });

  // ── Example-based tests ──────────────────────────────────────────────────

  it('menemukan buku berdasarkan judul dengan query uppercase', () => {
    const books = [
      { title: 'Laskar Pelangi', author: 'Andrea Hirata', status: 'sudah-dibaca' },
      { title: 'Bumi Manusia', author: 'Pramoedya Ananta Toer', status: 'ingin-dibaca' },
      { title: 'Negeri 5 Menara', author: 'Ahmad Fuadi', status: 'sedang-dibaca' },
    ];

    const result = controller.filterBooks('semua', 'LASKAR', books);

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Laskar Pelangi');
  });

  it('menemukan buku berdasarkan penulis dengan query mixed case', () => {
    const books = [
      { title: 'Laskar Pelangi', author: 'Andrea Hirata', status: 'sudah-dibaca' },
      { title: 'Bumi Manusia', author: 'Pramoedya Ananta Toer', status: 'ingin-dibaca' },
    ];

    const result = controller.filterBooks('semua', 'aNdReA', books);

    expect(result).toHaveLength(1);
    expect(result[0].author).toBe('Andrea Hirata');
  });

  it('menemukan buku yang cocok di judul atau penulis', () => {
    const books = [
      { title: 'Buku Andrea', author: 'Penulis Lain', status: 'ingin-dibaca' },
      { title: 'Judul Lain', author: 'Andrea Hirata', status: 'sedang-dibaca' },
      { title: 'Tidak Cocok', author: 'Penulis Berbeda', status: 'sudah-dibaca' },
    ];

    const result = controller.filterBooks('semua', 'andrea', books);

    expect(result).toHaveLength(2);
  });

  it('mengembalikan array kosong jika tidak ada buku yang cocok dengan query', () => {
    const books = [
      { title: 'Laskar Pelangi', author: 'Andrea Hirata', status: 'sudah-dibaca' },
      { title: 'Bumi Manusia', author: 'Pramoedya Ananta Toer', status: 'ingin-dibaca' },
    ];

    const result = controller.filterBooks('semua', 'xyz123notfound', books);

    expect(result).toHaveLength(0);
  });

  it('query kosong mengembalikan semua buku (tidak ada filter teks)', () => {
    const books = [
      { title: 'Buku A', author: 'Penulis A', status: 'ingin-dibaca' },
      { title: 'Buku B', author: 'Penulis B', status: 'sedang-dibaca' },
    ];

    const result = controller.filterBooks('semua', '', books);

    expect(result).toHaveLength(2);
  });

  it('filter status dan query teks dapat dikombinasikan', () => {
    const books = [
      { title: 'Laskar Pelangi', author: 'Andrea Hirata', status: 'sudah-dibaca' },
      { title: 'Laskar Bintang', author: 'Penulis Lain', status: 'ingin-dibaca' },
      { title: 'Bumi Manusia', author: 'Pramoedya', status: 'sudah-dibaca' },
    ];

    const result = controller.filterBooks('sudah-dibaca', 'laskar', books);

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Laskar Pelangi');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Task 6.4 — Property 11: Akurasi statistik buku
// Validates: Requirements 5.1, 5.2, 5.3
// ─────────────────────────────────────────────────────────────────────────────
describe('BookTrackerController.getStats — Property 11: Akurasi statistik buku', () => {
  // Arbitrary untuk menghasilkan buku dengan status acak
  const bookArb = fc.record({
    title: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
    author: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
    status: fc.constantFrom('ingin-dibaca', 'sedang-dibaca', 'sudah-dibaca'),
  });

  it('total harus sama dengan panjang array buku', () => {
    // Feature: book-tracker-blog, Property 11: Akurasi statistik buku
    fc.assert(
      fc.property(
        fc.array(bookArb, { minLength: 0, maxLength: 30 }),
        (booksData) => {
          const stats = controller.getStats(booksData);
          expect(stats.total).toBe(booksData.length);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('inginDibaca harus sama dengan jumlah buku berstatus "ingin-dibaca"', () => {
    // Feature: book-tracker-blog, Property 11: Akurasi statistik buku
    fc.assert(
      fc.property(
        fc.array(bookArb, { minLength: 0, maxLength: 30 }),
        (booksData) => {
          const stats = controller.getStats(booksData);
          const expected = booksData.filter((b) => b.status === 'ingin-dibaca').length;
          expect(stats.inginDibaca).toBe(expected);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('sedangDibaca harus sama dengan jumlah buku berstatus "sedang-dibaca"', () => {
    // Feature: book-tracker-blog, Property 11: Akurasi statistik buku
    fc.assert(
      fc.property(
        fc.array(bookArb, { minLength: 0, maxLength: 30 }),
        (booksData) => {
          const stats = controller.getStats(booksData);
          const expected = booksData.filter((b) => b.status === 'sedang-dibaca').length;
          expect(stats.sedangDibaca).toBe(expected);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('sudahDibaca harus sama dengan jumlah buku berstatus "sudah-dibaca"', () => {
    // Feature: book-tracker-blog, Property 11: Akurasi statistik buku
    fc.assert(
      fc.property(
        fc.array(bookArb, { minLength: 0, maxLength: 30 }),
        (booksData) => {
          const stats = controller.getStats(booksData);
          const expected = booksData.filter((b) => b.status === 'sudah-dibaca').length;
          expect(stats.sudahDibaca).toBe(expected);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('inginDibaca + sedangDibaca + sudahDibaca harus sama dengan total', () => {
    // Feature: book-tracker-blog, Property 11: Akurasi statistik buku
    fc.assert(
      fc.property(
        fc.array(bookArb, { minLength: 0, maxLength: 30 }),
        (booksData) => {
          const stats = controller.getStats(booksData);
          expect(stats.inginDibaca + stats.sedangDibaca + stats.sudahDibaca).toBe(stats.total);
        }
      ),
      { numRuns: 100 }
    );
  });

  // ── Example-based tests ──────────────────────────────────────────────────

  it('mengembalikan semua nol untuk koleksi kosong', () => {
    const stats = controller.getStats([]);
    expect(stats.total).toBe(0);
    expect(stats.inginDibaca).toBe(0);
    expect(stats.sedangDibaca).toBe(0);
    expect(stats.sudahDibaca).toBe(0);
  });

  it('menghitung statistik dengan benar untuk koleksi campuran', () => {
    const books = [
      { title: 'Buku A', author: 'Penulis A', status: 'ingin-dibaca' },
      { title: 'Buku B', author: 'Penulis B', status: 'ingin-dibaca' },
      { title: 'Buku C', author: 'Penulis C', status: 'sedang-dibaca' },
      { title: 'Buku D', author: 'Penulis D', status: 'sudah-dibaca' },
      { title: 'Buku E', author: 'Penulis E', status: 'sudah-dibaca' },
      { title: 'Buku F', author: 'Penulis F', status: 'sudah-dibaca' },
    ];

    const stats = controller.getStats(books);

    expect(stats.total).toBe(6);
    expect(stats.inginDibaca).toBe(2);
    expect(stats.sedangDibaca).toBe(1);
    expect(stats.sudahDibaca).toBe(3);
    expect(stats.inginDibaca + stats.sedangDibaca + stats.sudahDibaca).toBe(stats.total);
  });

  it('menghitung statistik dari storage jika tidak ada parameter books', () => {
    storage.saveBook({ title: 'Buku 1', author: 'Penulis 1', status: 'ingin-dibaca' });
    storage.saveBook({ title: 'Buku 2', author: 'Penulis 2', status: 'sedang-dibaca' });
    storage.saveBook({ title: 'Buku 3', author: 'Penulis 3', status: 'sudah-dibaca' });

    const stats = controller.getStats();

    expect(stats.total).toBe(3);
    expect(stats.inginDibaca).toBe(1);
    expect(stats.sedangDibaca).toBe(1);
    expect(stats.sudahDibaca).toBe(1);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Task 6.5 — Property 6: Membatalkan hapus mempertahankan data
// Validates: Requirements 2.5, 7.5
// ─────────────────────────────────────────────────────────────────────────────
describe('BookTrackerController.deleteBook — Property 6: Membatalkan hapus mempertahankan data', () => {
  // Arbitrary untuk menghasilkan buku valid
  const bookArb = fc.record({
    title: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
    author: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
    status: fc.constantFrom('ingin-dibaca', 'sedang-dibaca', 'sudah-dibaca'),
  });

  it('membatalkan hapus mempertahankan seluruh koleksi buku identik dengan sebelumnya', async () => {
    // Feature: book-tracker-blog, Property 6: Membatalkan hapus mempertahankan data
    await fc.assert(
      fc.asyncProperty(
        fc.array(bookArb, { minLength: 1, maxLength: 10 }),
        async (booksData) => {
          // Reset storage dan isi dengan buku-buku acak
          localStorage.clear();
          const freshStorage = new StorageService();

          // View mock dengan showConfirmDialog yang mengembalikan false (batal)
          const mockView = {
            showConfirmDialog: async () => false,
            renderBookList: () => {},
            renderBookStats: () => {},
          };

          const freshController = new BookTrackerController(freshStorage, mockView);

          // Simpan semua buku ke storage
          const savedBooks = booksData.map((b) => freshStorage.saveBook(b));

          // Ambil snapshot koleksi sebelum operasi hapus
          const beforeDelete = freshStorage.getBooks();

          // Pilih buku pertama untuk dicoba dihapus
          const targetId = savedBooks[0].id;

          // Jalankan deleteBook — user membatalkan (showConfirmDialog → false)
          const result = await freshController.deleteBook(targetId);

          // Harus mengembalikan false karena dibatalkan
          expect(result).toBe(false);

          // Koleksi setelah operasi harus identik dengan sebelumnya
          const afterDelete = freshStorage.getBooks();
          expect(afterDelete).toHaveLength(beforeDelete.length);

          // Setiap buku harus masih ada dengan id yang sama
          for (const book of beforeDelete) {
            const found = afterDelete.find((b) => b.id === book.id);
            expect(found).toBeDefined();
            expect(found.title).toBe(book.title);
            expect(found.author).toBe(book.author);
            expect(found.status).toBe(book.status);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('buku yang ditargetkan masih ada setelah hapus dibatalkan', async () => {
    // Feature: book-tracker-blog, Property 6: Membatalkan hapus mempertahankan data
    await fc.assert(
      fc.asyncProperty(
        fc.array(bookArb, { minLength: 1, maxLength: 10 }),
        async (booksData) => {
          localStorage.clear();
          const freshStorage = new StorageService();

          const mockView = {
            showConfirmDialog: async () => false,
            renderBookList: () => {},
            renderBookStats: () => {},
          };

          const freshController = new BookTrackerController(freshStorage, mockView);

          const savedBooks = booksData.map((b) => freshStorage.saveBook(b));
          const targetBook = savedBooks[0];

          // Batalkan penghapusan
          await freshController.deleteBook(targetBook.id);

          // Buku yang ditargetkan harus masih ada di storage
          const afterDelete = freshStorage.getBooks();
          const stillExists = afterDelete.find((b) => b.id === targetBook.id);
          expect(stillExists).toBeDefined();
        }
      ),
      { numRuns: 100 }
    );
  });

  // ── Example-based tests ──────────────────────────────────────────────────

  it('membatalkan hapus tidak mengubah jumlah buku di storage', async () => {
    const mockView = {
      showConfirmDialog: async () => false,
      renderBookList: () => {},
      renderBookStats: () => {},
    };
    const ctrl = new BookTrackerController(storage, mockView);

    storage.saveBook({ title: 'Buku A', author: 'Penulis A', status: 'ingin-dibaca' });
    storage.saveBook({ title: 'Buku B', author: 'Penulis B', status: 'sedang-dibaca' });
    const books = storage.getBooks();
    expect(books).toHaveLength(2);

    const result = await ctrl.deleteBook(books[0].id);

    expect(result).toBe(false);
    expect(storage.getBooks()).toHaveLength(2);
  });

  it('membatalkan hapus mengembalikan false', async () => {
    const mockView = {
      showConfirmDialog: async () => false,
      renderBookList: () => {},
      renderBookStats: () => {},
    };
    const ctrl = new BookTrackerController(storage, mockView);

    const saved = storage.saveBook({ title: 'Buku Test', author: 'Penulis Test', status: 'sudah-dibaca' });

    const result = await ctrl.deleteBook(saved.id);

    expect(result).toBe(false);
  });

  it('mengkonfirmasi hapus benar-benar menghapus buku dari storage', async () => {
    const mockView = {
      showConfirmDialog: async () => true,
      renderBookList: () => {},
      renderBookStats: () => {},
    };
    const ctrl = new BookTrackerController(storage, mockView);

    const saved = storage.saveBook({ title: 'Buku Hapus', author: 'Penulis Hapus', status: 'ingin-dibaca' });

    const result = await ctrl.deleteBook(saved.id);

    expect(result).toBe(true);
    const remaining = storage.getBooks();
    expect(remaining.find((b) => b.id === saved.id)).toBeUndefined();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Task 6.6 — Unit tests untuk BookTrackerController
// Requirements: 1.3, 3.5, 5.3
// ─────────────────────────────────────────────────────────────────────────────

// ── 6.6.1: Pesan validasi ditampilkan saat field wajib kosong ────────────────
describe('BookTrackerController — Pesan validasi saat field wajib kosong (Req 1.3)', () => {
  it('addBook dengan judul kosong mengembalikan success: false dan error judul', () => {
    const result = controller.addBook({
      title: '',
      author: 'Penulis Valid',
      status: 'ingin-dibaca',
    });

    expect(result.success).toBe(false);
    expect(result.errors).toBeDefined();
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors.some((e) => e.includes('Judul'))).toBe(true);
  });

  it('addBook dengan penulis kosong mengembalikan success: false dan error penulis', () => {
    const result = controller.addBook({
      title: 'Judul Valid',
      author: '',
      status: 'ingin-dibaca',
    });

    expect(result.success).toBe(false);
    expect(result.errors).toBeDefined();
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors.some((e) => e.includes('penulis'))).toBe(true);
  });

  it('addBook dengan judul dan penulis kosong mengembalikan kedua pesan error', () => {
    const result = controller.addBook({
      title: '',
      author: '',
      status: 'ingin-dibaca',
    });

    expect(result.success).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(2);
    expect(result.errors.some((e) => e.includes('Judul'))).toBe(true);
    expect(result.errors.some((e) => e.includes('penulis'))).toBe(true);
  });

  it('addBook dengan judul whitespace-only mengembalikan success: false', () => {
    const result = controller.addBook({
      title: '   ',
      author: 'Penulis Valid',
      status: 'ingin-dibaca',
    });

    expect(result.success).toBe(false);
    expect(result.errors.some((e) => e.includes('Judul'))).toBe(true);
  });

  it('addBook dengan penulis whitespace-only mengembalikan success: false', () => {
    const result = controller.addBook({
      title: 'Judul Valid',
      author: '   ',
      status: 'ingin-dibaca',
    });

    expect(result.success).toBe(false);
    expect(result.errors.some((e) => e.includes('penulis'))).toBe(true);
  });

  it('addBook dengan field wajib kosong memanggil view.showValidationError', () => {
    const showValidationError = vi.fn();
    const mockView = { showValidationError, renderBookList: vi.fn(), renderBookStats: vi.fn() };
    const ctrl = new BookTrackerController(storage, mockView);

    ctrl.addBook({ title: '', author: '', status: 'ingin-dibaca' });

    expect(showValidationError).toHaveBeenCalledOnce();
    const errorsArg = showValidationError.mock.calls[0][0];
    expect(Array.isArray(errorsArg)).toBe(true);
    expect(errorsArg.length).toBeGreaterThan(0);
  });

  it('addBook dengan data valid tidak memanggil view.showValidationError', () => {
    const showValidationError = vi.fn();
    const mockView = { showValidationError, renderBookList: vi.fn(), renderBookStats: vi.fn() };
    const ctrl = new BookTrackerController(storage, mockView);

    ctrl.addBook({ title: 'Judul Valid', author: 'Penulis Valid', status: 'ingin-dibaca' });

    expect(showValidationError).not.toHaveBeenCalled();
  });

  it('editBook dengan judul kosong mengembalikan success: false dan error judul', () => {
    const saved = storage.saveBook({ title: 'Buku Asli', author: 'Penulis Asli', status: 'ingin-dibaca' });

    const result = controller.editBook(saved.id, {
      title: '',
      author: 'Penulis Valid',
      status: 'ingin-dibaca',
    });

    expect(result.success).toBe(false);
    expect(result.errors.some((e) => e.includes('Judul'))).toBe(true);
  });

  it('editBook dengan penulis kosong mengembalikan success: false dan error penulis', () => {
    const saved = storage.saveBook({ title: 'Buku Asli', author: 'Penulis Asli', status: 'ingin-dibaca' });

    const result = controller.editBook(saved.id, {
      title: 'Judul Valid',
      author: '',
      status: 'ingin-dibaca',
    });

    expect(result.success).toBe(false);
    expect(result.errors.some((e) => e.includes('penulis'))).toBe(true);
  });

  it('addBook dengan field wajib kosong tidak menyimpan buku ke storage', () => {
    controller.addBook({ title: '', author: '', status: 'ingin-dibaca' });

    const books = storage.getBooks();
    expect(books).toHaveLength(0);
  });

  it('editBook dengan field wajib kosong tidak mengubah data buku di storage', () => {
    const saved = storage.saveBook({ title: 'Buku Asli', author: 'Penulis Asli', status: 'ingin-dibaca' });

    controller.editBook(saved.id, { title: '', author: '', status: 'ingin-dibaca' });

    const books = storage.getBooks();
    expect(books[0].title).toBe('Buku Asli');
    expect(books[0].author).toBe('Penulis Asli');
  });
});

// ── 6.6.2: Pesan "Tidak ada buku yang ditemukan" saat filter/pencarian tidak cocok ──
describe('BookTrackerController — Pesan "Tidak ada buku yang ditemukan" (Req 3.5)', () => {
  it('filterBooks mengembalikan array kosong saat tidak ada buku yang cocok dengan status filter', () => {
    const books = [
      { title: 'Buku A', author: 'Penulis A', status: 'ingin-dibaca' },
      { title: 'Buku B', author: 'Penulis B', status: 'ingin-dibaca' },
    ];

    const result = controller.filterBooks('sudah-dibaca', '', books);

    expect(result).toHaveLength(0);
  });

  it('filterBooks mengembalikan array kosong saat tidak ada buku yang cocok dengan query pencarian', () => {
    const books = [
      { title: 'Laskar Pelangi', author: 'Andrea Hirata', status: 'sudah-dibaca' },
      { title: 'Bumi Manusia', author: 'Pramoedya', status: 'ingin-dibaca' },
    ];

    const result = controller.filterBooks('semua', 'xyz123tidakada', books);

    expect(result).toHaveLength(0);
  });

  it('filterBooks mengembalikan array kosong saat kombinasi status dan query tidak cocok', () => {
    const books = [
      { title: 'Laskar Pelangi', author: 'Andrea Hirata', status: 'sudah-dibaca' },
      { title: 'Bumi Manusia', author: 'Pramoedya', status: 'ingin-dibaca' },
    ];

    // "Laskar" ada tapi statusnya sudah-dibaca, bukan sedang-dibaca
    const result = controller.filterBooks('sedang-dibaca', 'Laskar', books);

    expect(result).toHaveLength(0);
  });

  it('filterBooks mengembalikan array kosong saat koleksi buku kosong', () => {
    const result = controller.filterBooks('semua', 'apapun', []);

    expect(result).toHaveLength(0);
  });

  it('filterBooks mengembalikan array kosong saat storage kosong dan tidak ada buku yang cocok', () => {
    // Storage kosong, tidak ada buku sama sekali
    const result = controller.filterBooks('ingin-dibaca', '');

    expect(result).toHaveLength(0);
  });

  it('filterBooks mengembalikan array kosong saat query hanya whitespace dan tidak ada buku dengan status cocok', () => {
    const books = [
      { title: 'Buku A', author: 'Penulis A', status: 'ingin-dibaca' },
    ];

    // Query whitespace dianggap kosong, filter hanya berdasarkan status
    const result = controller.filterBooks('sudah-dibaca', '   ', books);

    expect(result).toHaveLength(0);
  });

  it('filterBooks mengembalikan buku yang cocok saat ada kecocokan (bukan empty state)', () => {
    const books = [
      { title: 'Laskar Pelangi', author: 'Andrea Hirata', status: 'sudah-dibaca' },
      { title: 'Bumi Manusia', author: 'Pramoedya', status: 'ingin-dibaca' },
    ];

    const result = controller.filterBooks('semua', 'Laskar', books);

    // Harus ada hasil, bukan empty state
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Laskar Pelangi');
  });
});

// ── 6.6.3: Statistik diperbarui otomatis setelah tambah/edit/hapus buku ──────
describe('BookTrackerController — Statistik diperbarui otomatis (Req 5.3)', () => {
  it('getStats mencerminkan penambahan buku baru', () => {
    const statsBefore = controller.getStats();
    expect(statsBefore.total).toBe(0);

    controller.addBook({ title: 'Buku Baru', author: 'Penulis Baru', status: 'ingin-dibaca' });

    const statsAfter = controller.getStats();
    expect(statsAfter.total).toBe(1);
    expect(statsAfter.inginDibaca).toBe(1);
  });

  it('getStats mencerminkan perubahan status setelah edit buku', () => {
    const saved = storage.saveBook({ title: 'Buku Test', author: 'Penulis Test', status: 'ingin-dibaca' });

    const statsBefore = controller.getStats();
    expect(statsBefore.inginDibaca).toBe(1);
    expect(statsBefore.sudahDibaca).toBe(0);

    controller.editBook(saved.id, { title: 'Buku Test', author: 'Penulis Test', status: 'sudah-dibaca' });

    const statsAfter = controller.getStats();
    expect(statsAfter.inginDibaca).toBe(0);
    expect(statsAfter.sudahDibaca).toBe(1);
    expect(statsAfter.total).toBe(1);
  });

  it('getStats mencerminkan penghapusan buku', async () => {
    const saved = storage.saveBook({ title: 'Buku Hapus', author: 'Penulis Hapus', status: 'sedang-dibaca' });

    const statsBefore = controller.getStats();
    expect(statsBefore.total).toBe(1);
    expect(statsBefore.sedangDibaca).toBe(1);

    const mockView = {
      showConfirmDialog: async () => true,
      renderBookList: vi.fn(),
      renderBookStats: vi.fn(),
    };
    const ctrl = new BookTrackerController(storage, mockView);
    await ctrl.deleteBook(saved.id);

    const statsAfter = controller.getStats();
    expect(statsAfter.total).toBe(0);
    expect(statsAfter.sedangDibaca).toBe(0);
  });

  it('view.renderBookStats dipanggil setelah addBook berhasil', () => {
    const renderBookStats = vi.fn();
    const mockView = {
      renderBookList: vi.fn(),
      renderBookStats,
      showValidationError: vi.fn(),
    };
    const ctrl = new BookTrackerController(storage, mockView);

    ctrl.addBook({ title: 'Buku Baru', author: 'Penulis Baru', status: 'ingin-dibaca' });

    expect(renderBookStats).toHaveBeenCalledOnce();
    const statsArg = renderBookStats.mock.calls[0][0];
    expect(statsArg.total).toBe(1);
    expect(statsArg.inginDibaca).toBe(1);
  });

  it('view.renderBookStats dipanggil setelah editBook berhasil', () => {
    const saved = storage.saveBook({ title: 'Buku Asli', author: 'Penulis Asli', status: 'ingin-dibaca' });

    const renderBookStats = vi.fn();
    const mockView = {
      renderBookList: vi.fn(),
      renderBookStats,
      showValidationError: vi.fn(),
    };
    const ctrl = new BookTrackerController(storage, mockView);

    ctrl.editBook(saved.id, { title: 'Buku Diubah', author: 'Penulis Asli', status: 'sudah-dibaca' });

    expect(renderBookStats).toHaveBeenCalledOnce();
    const statsArg = renderBookStats.mock.calls[0][0];
    expect(statsArg.sudahDibaca).toBe(1);
    expect(statsArg.inginDibaca).toBe(0);
  });

  it('view.renderBookStats dipanggil setelah deleteBook dikonfirmasi', async () => {
    const saved = storage.saveBook({ title: 'Buku Hapus', author: 'Penulis Hapus', status: 'sedang-dibaca' });

    const renderBookStats = vi.fn();
    const mockView = {
      showConfirmDialog: async () => true,
      renderBookList: vi.fn(),
      renderBookStats,
    };
    const ctrl = new BookTrackerController(storage, mockView);

    await ctrl.deleteBook(saved.id);

    expect(renderBookStats).toHaveBeenCalledOnce();
    const statsArg = renderBookStats.mock.calls[0][0];
    expect(statsArg.total).toBe(0);
    expect(statsArg.sedangDibaca).toBe(0);
  });

  it('view.renderBookStats tidak dipanggil saat addBook gagal validasi', () => {
    const renderBookStats = vi.fn();
    const mockView = {
      renderBookList: vi.fn(),
      renderBookStats,
      showValidationError: vi.fn(),
    };
    const ctrl = new BookTrackerController(storage, mockView);

    ctrl.addBook({ title: '', author: '', status: 'ingin-dibaca' });

    expect(renderBookStats).not.toHaveBeenCalled();
  });

  it('statistik total bertambah satu setiap kali addBook berhasil', () => {
    for (let i = 1; i <= 3; i++) {
      controller.addBook({ title: `Buku ${i}`, author: `Penulis ${i}`, status: 'ingin-dibaca' });
      const stats = controller.getStats();
      expect(stats.total).toBe(i);
    }
  });

  it('statistik per-status dihitung ulang dengan benar setelah beberapa operasi', async () => {
    // Tambah 3 buku dengan status berbeda
    const b1 = storage.saveBook({ title: 'Buku 1', author: 'P1', status: 'ingin-dibaca' });
    const b2 = storage.saveBook({ title: 'Buku 2', author: 'P2', status: 'sedang-dibaca' });
    storage.saveBook({ title: 'Buku 3', author: 'P3', status: 'sudah-dibaca' });

    let stats = controller.getStats();
    expect(stats.total).toBe(3);
    expect(stats.inginDibaca).toBe(1);
    expect(stats.sedangDibaca).toBe(1);
    expect(stats.sudahDibaca).toBe(1);

    // Edit buku 1: ingin-dibaca → sudah-dibaca
    controller.editBook(b1.id, { title: 'Buku 1', author: 'P1', status: 'sudah-dibaca' });

    stats = controller.getStats();
    expect(stats.inginDibaca).toBe(0);
    expect(stats.sudahDibaca).toBe(2);

    // Hapus buku 2
    const mockView = {
      showConfirmDialog: async () => true,
      renderBookList: vi.fn(),
      renderBookStats: vi.fn(),
    };
    const ctrl = new BookTrackerController(storage, mockView);
    await ctrl.deleteBook(b2.id);

    stats = controller.getStats();
    expect(stats.total).toBe(2);
    expect(stats.sedangDibaca).toBe(0);
    expect(stats.sudahDibaca).toBe(2);
  });
});
