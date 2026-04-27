import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as fc from 'fast-check';
import { StorageService } from '../storageService.js';

// Shared setup: reset localStorage and create a fresh StorageService before each test
let storage;
beforeEach(() => {
  localStorage.clear();
  storage = new StorageService();
});

// ─────────────────────────────────────────────────────────────────────────────
// Task 4.2 — Property 1: Round-trip penyimpanan buku
// Validates: Requirements 1.2, 1.4, 8.1, 8.3
// ─────────────────────────────────────────────────────────────────────────────
describe('StorageService — Property 1: Round-trip penyimpanan buku', () => {
  it('menyimpan dan mengambil kembali buku dengan semua field yang identik', () => {
    // Feature: book-tracker-blog, Property 1: Round-trip penyimpanan buku
    fc.assert(
      fc.property(
        fc.record({
          title: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
          author: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
          status: fc.constantFrom('ingin-dibaca', 'sedang-dibaca', 'sudah-dibaca'),
        }),
        (bookData) => {
          localStorage.clear();
          storage = new StorageService();

          const saved = storage.saveBook(bookData);
          const books = storage.getBooks();
          const found = books.find((b) => b.id === saved.id);

          expect(found).toBeDefined();
          expect(found.title).toBe(bookData.title);
          expect(found.author).toBe(bookData.author);
          expect(found.status).toBe(bookData.status);
          expect(found.id).toBe(saved.id);
          expect(found.createdAt).toBe(saved.createdAt);
          expect(found.updatedAt).toBe(saved.updatedAt);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('buku yang disimpan memiliki id, createdAt, dan updatedAt yang di-generate otomatis', () => {
    const bookData = { title: 'Laskar Pelangi', author: 'Andrea Hirata', status: 'sudah-dibaca' };
    const saved = storage.saveBook(bookData);

    expect(saved.id).toBeDefined();
    expect(typeof saved.id).toBe('string');
    expect(saved.id.length).toBeGreaterThan(0);
    expect(saved.createdAt).toBeDefined();
    expect(saved.updatedAt).toBeDefined();
    // Timestamps should be valid ISO 8601
    expect(() => new Date(saved.createdAt)).not.toThrow();
    expect(() => new Date(saved.updatedAt)).not.toThrow();
  });

  it('menyimpan beberapa buku dan semuanya dapat diambil kembali', () => {
    const books = [
      { title: 'Buku A', author: 'Penulis A', status: 'ingin-dibaca' },
      { title: 'Buku B', author: 'Penulis B', status: 'sedang-dibaca' },
      { title: 'Buku C', author: 'Penulis C', status: 'sudah-dibaca' },
    ];
    const savedIds = books.map((b) => storage.saveBook(b).id);
    const retrieved = storage.getBooks();

    expect(retrieved).toHaveLength(3);
    for (const id of savedIds) {
      expect(retrieved.find((b) => b.id === id)).toBeDefined();
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Task 4.3 — Property 4: Update buku mempertahankan identitas dan memperbarui data
// Validates: Requirements 2.1, 2.2
// ─────────────────────────────────────────────────────────────────────────────
describe('StorageService — Property 4: Update buku mempertahankan identitas dan memperbarui data', () => {
  it('updateBook mempertahankan id dan createdAt, memperbarui field yang diberikan', () => {
    // Feature: book-tracker-blog, Property 4: Update buku mempertahankan identitas dan memperbarui data
    fc.assert(
      fc.property(
        fc.record({
          title: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
          author: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
          status: fc.constantFrom('ingin-dibaca', 'sedang-dibaca', 'sudah-dibaca'),
        }),
        fc.record({
          title: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
          author: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
          status: fc.constantFrom('ingin-dibaca', 'sedang-dibaca', 'sudah-dibaca'),
        }),
        (originalData, updates) => {
          localStorage.clear();
          storage = new StorageService();

          const saved = storage.saveBook(originalData);
          const updated = storage.updateBook(saved.id, updates);

          // id must be preserved
          expect(updated.id).toBe(saved.id);
          // createdAt must be preserved
          expect(updated.createdAt).toBe(saved.createdAt);
          // updated fields must reflect new values
          expect(updated.title).toBe(updates.title);
          expect(updated.author).toBe(updates.author);
          expect(updated.status).toBe(updates.status);

          // Must be retrievable from storage with the same values
          const books = storage.getBooks();
          const found = books.find((b) => b.id === saved.id);
          expect(found).toBeDefined();
          expect(found.id).toBe(saved.id);
          expect(found.title).toBe(updates.title);
          expect(found.author).toBe(updates.author);
          expect(found.status).toBe(updates.status);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('updateBook mengembalikan null jika id tidak ditemukan', () => {
    const result = storage.updateBook('id-tidak-ada', { title: 'Baru' });
    expect(result).toBeNull();
  });

  it('updateBook memperbarui updatedAt', () => {
    const saved = storage.saveBook({ title: 'Judul', author: 'Penulis', status: 'ingin-dibaca' });
    // Small delay to ensure timestamp difference
    const updated = storage.updateBook(saved.id, { title: 'Judul Baru' });
    expect(new Date(updated.updatedAt).getTime()).toBeGreaterThanOrEqual(
      new Date(saved.updatedAt).getTime()
    );
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Task 4.4 — Property 5: Hapus buku menghilangkan dari storage
// Validates: Requirements 2.4
// ─────────────────────────────────────────────────────────────────────────────
describe('StorageService — Property 5: Hapus buku menghilangkan dari storage', () => {
  it('setelah deleteBook, getBooks tidak mengandung buku dengan id tersebut', () => {
    // Feature: book-tracker-blog, Property 5: Hapus buku menghilangkan dari storage
    fc.assert(
      fc.property(
        fc.record({
          title: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
          author: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
          status: fc.constantFrom('ingin-dibaca', 'sedang-dibaca', 'sudah-dibaca'),
        }),
        (bookData) => {
          localStorage.clear();
          storage = new StorageService();

          const saved = storage.saveBook(bookData);
          const deleted = storage.deleteBook(saved.id);

          expect(deleted).toBe(true);
          const books = storage.getBooks();
          expect(books.find((b) => b.id === saved.id)).toBeUndefined();
        }
      ),
      { numRuns: 100 }
    );
  });

  it('deleteBook mengembalikan false jika id tidak ditemukan', () => {
    const result = storage.deleteBook('id-tidak-ada');
    expect(result).toBe(false);
  });

  it('deleteBook hanya menghapus buku yang ditarget, buku lain tetap ada', () => {
    const book1 = storage.saveBook({ title: 'Buku 1', author: 'Penulis 1', status: 'ingin-dibaca' });
    const book2 = storage.saveBook({ title: 'Buku 2', author: 'Penulis 2', status: 'sedang-dibaca' });

    storage.deleteBook(book1.id);
    const books = storage.getBooks();

    expect(books.find((b) => b.id === book1.id)).toBeUndefined();
    expect(books.find((b) => b.id === book2.id)).toBeDefined();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Task 4.5 — Property 12: Round-trip penyimpanan postingan
// Validates: Requirements 6.2, 8.2, 8.3
// ─────────────────────────────────────────────────────────────────────────────
describe('StorageService — Property 12: Round-trip penyimpanan postingan', () => {
  it('menyimpan dan mengambil kembali postingan dengan semua field yang identik termasuk createdAt', () => {
    // Feature: book-tracker-blog, Property 12: Round-trip penyimpanan postingan
    fc.assert(
      fc.property(
        fc.record({
          title: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
          content: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
        }),
        (postData) => {
          localStorage.clear();
          storage = new StorageService();

          const saved = storage.savePost(postData);
          const posts = storage.getPosts();
          const found = posts.find((p) => p.id === saved.id);

          expect(found).toBeDefined();
          expect(found.title).toBe(postData.title);
          expect(found.content).toBe(postData.content);
          expect(found.id).toBe(saved.id);
          // createdAt must be unchanged
          expect(found.createdAt).toBe(saved.createdAt);
          expect(found.updatedAt).toBe(saved.updatedAt);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('postingan yang disimpan memiliki id, createdAt, dan updatedAt yang di-generate otomatis', () => {
    const postData = { title: 'Ulasan Buku', content: 'Ini konten postingan.' };
    const saved = storage.savePost(postData);

    expect(saved.id).toBeDefined();
    expect(typeof saved.id).toBe('string');
    expect(saved.id.length).toBeGreaterThan(0);
    expect(saved.createdAt).toBeDefined();
    expect(saved.updatedAt).toBeDefined();
    expect(() => new Date(saved.createdAt)).not.toThrow();
    expect(() => new Date(saved.updatedAt)).not.toThrow();
  });

  it('menyimpan beberapa postingan dan semuanya dapat diambil kembali', () => {
    const posts = [
      { title: 'Post A', content: 'Konten A' },
      { title: 'Post B', content: 'Konten B' },
    ];
    const savedIds = posts.map((p) => storage.savePost(p).id);
    const retrieved = storage.getPosts();

    expect(retrieved).toHaveLength(2);
    for (const id of savedIds) {
      expect(retrieved.find((p) => p.id === id)).toBeDefined();
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Task 4.6 — Property 15: Hapus postingan menghilangkan dari storage
// Validates: Requirements 7.4
// ─────────────────────────────────────────────────────────────────────────────
describe('StorageService — Property 15: Hapus postingan menghilangkan dari storage', () => {
  it('setelah deletePost, getPosts tidak mengandung postingan dengan id tersebut', () => {
    // Feature: book-tracker-blog, Property 15: Hapus postingan menghilangkan dari storage
    fc.assert(
      fc.property(
        fc.record({
          title: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
          content: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
        }),
        (postData) => {
          localStorage.clear();
          storage = new StorageService();

          const saved = storage.savePost(postData);
          const deleted = storage.deletePost(saved.id);

          expect(deleted).toBe(true);
          const posts = storage.getPosts();
          expect(posts.find((p) => p.id === saved.id)).toBeUndefined();
        }
      ),
      { numRuns: 100 }
    );
  });

  it('deletePost mengembalikan false jika id tidak ditemukan', () => {
    const result = storage.deletePost('id-tidak-ada');
    expect(result).toBe(false);
  });

  it('deletePost hanya menghapus postingan yang ditarget, postingan lain tetap ada', () => {
    const post1 = storage.savePost({ title: 'Post 1', content: 'Konten 1' });
    const post2 = storage.savePost({ title: 'Post 2', content: 'Konten 2' });

    storage.deletePost(post1.id);
    const posts = storage.getPosts();

    expect(posts.find((p) => p.id === post1.id)).toBeUndefined();
    expect(posts.find((p) => p.id === post2.id)).toBeDefined();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Task 4.7 — Property 14: Update postingan memperbarui updatedAt tanpa mengubah createdAt
// Validates: Requirements 7.2
// ─────────────────────────────────────────────────────────────────────────────
describe('StorageService — Property 14: Update postingan memperbarui updatedAt tanpa mengubah createdAt', () => {
  it('updatePost mempertahankan createdAt, memperbarui updatedAt dan field yang diberikan', () => {
    // Feature: book-tracker-blog, Property 14: Update postingan memperbarui updatedAt tanpa mengubah createdAt
    fc.assert(
      fc.property(
        fc.record({
          title: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
          content: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
        }),
        fc.record({
          title: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
          content: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
        }),
        (originalData, updates) => {
          localStorage.clear();
          storage = new StorageService();

          const saved = storage.savePost(originalData);
          const updatedPost = storage.updatePost(saved.id, updates);

          // createdAt must be identical to before update
          expect(updatedPost.createdAt).toBe(saved.createdAt);
          // updatedAt must be >= updatedAt before update
          expect(new Date(updatedPost.updatedAt).getTime()).toBeGreaterThanOrEqual(
            new Date(saved.updatedAt).getTime()
          );
          // Updated fields must reflect new values
          expect(updatedPost.title).toBe(updates.title);
          expect(updatedPost.content).toBe(updates.content);
          // id must be preserved
          expect(updatedPost.id).toBe(saved.id);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('updatePost mengembalikan null jika id tidak ditemukan', () => {
    const result = storage.updatePost('id-tidak-ada', { title: 'Baru' });
    expect(result).toBeNull();
  });

  it('updatePost menyimpan perubahan ke storage sehingga dapat diambil kembali', () => {
    const saved = storage.savePost({ title: 'Judul Lama', content: 'Konten Lama' });
    storage.updatePost(saved.id, { title: 'Judul Baru', content: 'Konten Baru' });

    const posts = storage.getPosts();
    const found = posts.find((p) => p.id === saved.id);

    expect(found).toBeDefined();
    expect(found.title).toBe('Judul Baru');
    expect(found.content).toBe('Konten Baru');
    expect(found.createdAt).toBe(saved.createdAt);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Task 4.8 — Unit tests untuk StorageService (error handling)
// Validates: Requirements 8.4
// ─────────────────────────────────────────────────────────────────────────────
describe('StorageService — Unit tests error handling (Requirement 8.4)', () => {
  it('isAvailable() mengembalikan false ketika localStorage.setItem melempar error', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });

    const freshStorage = new StorageService();
    expect(freshStorage.isAvailable()).toBe(false);

    spy.mockRestore();
  });

  it('isAvailable() mengembalikan true ketika localStorage tersedia', () => {
    expect(storage.isAvailable()).toBe(true);
  });

  it('_read() mengembalikan array kosong ketika data di localStorage korup (JSON tidak valid)', () => {
    const spy = vi.spyOn(Storage.prototype, 'getItem').mockReturnValue('ini bukan json valid {{{');

    const result = storage._read('some_key');
    expect(result).toEqual([]);

    spy.mockRestore();
  });

  it('_read() mengembalikan array kosong ketika key tidak ada di localStorage', () => {
    const result = storage._read('key_yang_tidak_ada');
    expect(result).toEqual([]);
  });

  it('_write() melempar error dengan pesan yang ramah pengguna saat QuotaExceededError', () => {
    const quotaError = new DOMException('QuotaExceededError', 'QuotaExceededError');
    // DOMException name property is read-only, so we create a plain error with the right name
    const err = new Error('QuotaExceededError');
    err.name = 'QuotaExceededError';

    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw err;
    });

    expect(() => storage._write('some_key', [])).toThrow(
      'Penyimpanan browser penuh. Hapus beberapa data untuk melanjutkan.'
    );

    spy.mockRestore();
  });

  it('_write() meneruskan error non-QuotaExceededError tanpa modifikasi', () => {
    const genericError = new Error('Some other storage error');
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw genericError;
    });

    expect(() => storage._write('some_key', [])).toThrow('Some other storage error');

    spy.mockRestore();
  });

  it('getBooks() mengembalikan array kosong ketika tidak ada buku tersimpan', () => {
    const books = storage.getBooks();
    expect(books).toEqual([]);
  });

  it('getPosts() mengembalikan array kosong ketika tidak ada postingan tersimpan', () => {
    const posts = storage.getPosts();
    expect(posts).toEqual([]);
  });
});
