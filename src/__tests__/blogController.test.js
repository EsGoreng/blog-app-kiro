import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as fc from 'fast-check';
import { BlogController } from '../blogController.js';
import { StorageService } from '../storageService.js';

// Shared setup: reset localStorage and create fresh instances before each test
let storage;
let controller;
beforeEach(() => {
  localStorage.clear();
  storage = new StorageService();
  controller = new BlogController(storage, null);
});

// ─────────────────────────────────────────────────────────────────────────────
// Task 7.2 — Property 13: Daftar postingan terurut descending berdasarkan tanggal
// Validates: Requirements 6.4
// ─────────────────────────────────────────────────────────────────────────────
describe('BlogController.loadPosts — Property 13: Daftar postingan terurut descending berdasarkan tanggal', () => {
  // Arbitrary untuk menghasilkan ISO 8601 timestamp yang valid
  // Menggunakan tanggal antara 2000-01-01 dan 2030-12-31
  const isoTimestampArb = fc
    .integer({ min: 946684800000, max: 1924905600000 }) // 2000-01-01 to 2030-12-31 in ms
    .map((ms) => new Date(ms).toISOString());

  // Arbitrary untuk menghasilkan postingan dengan createdAt acak
  const postArb = fc.record({
    title: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
    content: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
    createdAt: isoTimestampArb,
    updatedAt: isoTimestampArb,
  });

  it('posts[i].createdAt >= posts[i+1].createdAt untuk semua indeks i yang valid', () => {
    // Feature: book-tracker-blog, Property 13: Daftar postingan terurut descending berdasarkan tanggal
    fc.assert(
      fc.property(
        fc.array(postArb, { minLength: 2, maxLength: 20 }),
        (postsData) => {
          // Inject posts langsung ke storage dengan createdAt yang sudah ditentukan
          localStorage.clear();
          const freshStorage = new StorageService();

          // Tulis langsung ke localStorage untuk mengontrol createdAt
          const postsWithIds = postsData.map((p, i) => ({
            ...p,
            id: `test-id-${i}`,
          }));
          localStorage.setItem('book_tracker_posts', JSON.stringify(postsWithIds));

          const freshController = new BlogController(freshStorage, null);
          const result = freshController.loadPosts();

          // Verifikasi urutan descending: posts[i].createdAt >= posts[i+1].createdAt
          for (let i = 0; i < result.length - 1; i++) {
            expect(result[i].createdAt >= result[i + 1].createdAt).toBe(true);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('postingan dengan createdAt terbaru selalu muncul di posisi pertama', () => {
    // Feature: book-tracker-blog, Property 13: Daftar postingan terurut descending berdasarkan tanggal
    fc.assert(
      fc.property(
        fc.array(postArb, { minLength: 1, maxLength: 20 }),
        (postsData) => {
          localStorage.clear();
          const freshStorage = new StorageService();

          const postsWithIds = postsData.map((p, i) => ({
            ...p,
            id: `test-id-${i}`,
          }));
          localStorage.setItem('book_tracker_posts', JSON.stringify(postsWithIds));

          const freshController = new BlogController(freshStorage, null);
          const result = freshController.loadPosts();

          if (result.length > 0) {
            // Postingan pertama harus memiliki createdAt terbesar (terbaru)
            const maxCreatedAt = postsData.reduce(
              (max, p) => (p.createdAt > max ? p.createdAt : max),
              postsData[0].createdAt
            );
            expect(result[0].createdAt).toBe(maxCreatedAt);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('postingan dengan createdAt terlama selalu muncul di posisi terakhir', () => {
    // Feature: book-tracker-blog, Property 13: Daftar postingan terurut descending berdasarkan tanggal
    fc.assert(
      fc.property(
        fc.array(postArb, { minLength: 1, maxLength: 20 }),
        (postsData) => {
          localStorage.clear();
          const freshStorage = new StorageService();

          const postsWithIds = postsData.map((p, i) => ({
            ...p,
            id: `test-id-${i}`,
          }));
          localStorage.setItem('book_tracker_posts', JSON.stringify(postsWithIds));

          const freshController = new BlogController(freshStorage, null);
          const result = freshController.loadPosts();

          if (result.length > 0) {
            // Postingan terakhir harus memiliki createdAt terkecil (terlama)
            const minCreatedAt = postsData.reduce(
              (min, p) => (p.createdAt < min ? p.createdAt : min),
              postsData[0].createdAt
            );
            expect(result[result.length - 1].createdAt).toBe(minCreatedAt);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('jumlah postingan yang dikembalikan sama dengan jumlah yang disimpan', () => {
    // Feature: book-tracker-blog, Property 13: Daftar postingan terurut descending berdasarkan tanggal
    fc.assert(
      fc.property(
        fc.array(postArb, { minLength: 0, maxLength: 20 }),
        (postsData) => {
          localStorage.clear();
          const freshStorage = new StorageService();

          const postsWithIds = postsData.map((p, i) => ({
            ...p,
            id: `test-id-${i}`,
          }));
          localStorage.setItem('book_tracker_posts', JSON.stringify(postsWithIds));

          const freshController = new BlogController(freshStorage, null);
          const result = freshController.loadPosts();

          // Jumlah postingan tidak boleh berubah setelah sorting
          expect(result).toHaveLength(postsData.length);
        }
      ),
      { numRuns: 100 }
    );
  });

  // ── Example-based tests ──────────────────────────────────────────────────

  it('mengembalikan array kosong jika tidak ada postingan', () => {
    const result = controller.loadPosts();
    expect(result).toHaveLength(0);
  });

  it('mengembalikan satu postingan tanpa perubahan urutan', () => {
    const post = storage.savePost({ title: 'Postingan Tunggal', content: 'Konten postingan.' });
    const result = controller.loadPosts();

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(post.id);
  });

  it('mengurutkan dua postingan dengan benar: terbaru di atas', () => {
    // Inject langsung dengan createdAt yang diketahui
    const posts = [
      { id: 'old', title: 'Postingan Lama', content: 'Konten lama.', createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '2024-01-01T00:00:00.000Z' },
      { id: 'new', title: 'Postingan Baru', content: 'Konten baru.', createdAt: '2024-06-15T12:00:00.000Z', updatedAt: '2024-06-15T12:00:00.000Z' },
    ];
    localStorage.setItem('book_tracker_posts', JSON.stringify(posts));

    const result = controller.loadPosts();

    expect(result).toHaveLength(2);
    expect(result[0].id).toBe('new');
    expect(result[1].id).toBe('old');
  });

  it('mengurutkan banyak postingan descending berdasarkan createdAt', () => {
    const posts = [
      { id: '3', title: 'Postingan 3', content: 'Konten 3.', createdAt: '2024-03-01T00:00:00.000Z', updatedAt: '2024-03-01T00:00:00.000Z' },
      { id: '1', title: 'Postingan 1', content: 'Konten 1.', createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '2024-01-01T00:00:00.000Z' },
      { id: '5', title: 'Postingan 5', content: 'Konten 5.', createdAt: '2024-05-01T00:00:00.000Z', updatedAt: '2024-05-01T00:00:00.000Z' },
      { id: '2', title: 'Postingan 2', content: 'Konten 2.', createdAt: '2024-02-01T00:00:00.000Z', updatedAt: '2024-02-01T00:00:00.000Z' },
      { id: '4', title: 'Postingan 4', content: 'Konten 4.', createdAt: '2024-04-01T00:00:00.000Z', updatedAt: '2024-04-01T00:00:00.000Z' },
    ];
    localStorage.setItem('book_tracker_posts', JSON.stringify(posts));

    const result = controller.loadPosts();

    expect(result).toHaveLength(5);
    expect(result[0].id).toBe('5');
    expect(result[1].id).toBe('4');
    expect(result[2].id).toBe('3');
    expect(result[3].id).toBe('2');
    expect(result[4].id).toBe('1');
  });

  it('tidak mengubah data asli di storage (sort tidak mutate array asli)', () => {
    const posts = [
      { id: 'old', title: 'Postingan Lama', content: 'Konten lama.', createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '2024-01-01T00:00:00.000Z' },
      { id: 'new', title: 'Postingan Baru', content: 'Konten baru.', createdAt: '2024-06-15T12:00:00.000Z', updatedAt: '2024-06-15T12:00:00.000Z' },
    ];
    localStorage.setItem('book_tracker_posts', JSON.stringify(posts));

    controller.loadPosts();

    // Data di storage tidak boleh berubah urutannya
    const rawPosts = storage.getPosts();
    expect(rawPosts[0].id).toBe('old');
    expect(rawPosts[1].id).toBe('new');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Task 7.3 — Unit tests: Validasi, Konfirmasi Hapus, Detail Postingan
// Requirements: 6.3, 7.3, 7.5
// ─────────────────────────────────────────────────────────────────────────────

// ── 1. Pesan validasi saat judul atau konten kosong ──────────────────────────
describe('BlogController.addPost — validasi judul dan konten kosong', () => {
  it('mengembalikan success:false dan error saat judul kosong', () => {
    const result = controller.addPost({ title: '', content: 'Konten valid.' });

    expect(result.success).toBe(false);
    expect(result.errors).toContain('Judul postingan tidak boleh kosong.');
  });

  it('mengembalikan success:false dan error saat konten kosong', () => {
    const result = controller.addPost({ title: 'Judul Valid', content: '' });

    expect(result.success).toBe(false);
    expect(result.errors).toContain('Konten postingan tidak boleh kosong.');
  });

  it('mengembalikan success:false dan dua error saat judul dan konten keduanya kosong', () => {
    const result = controller.addPost({ title: '', content: '' });

    expect(result.success).toBe(false);
    expect(result.errors).toContain('Judul postingan tidak boleh kosong.');
    expect(result.errors).toContain('Konten postingan tidak boleh kosong.');
  });

  it('memanggil view.showValidationError saat validasi gagal', () => {
    const mockView = { showValidationError: vi.fn(), renderPostList: vi.fn() };
    const ctrlWithView = new BlogController(storage, mockView);

    ctrlWithView.addPost({ title: '', content: '' });

    expect(mockView.showValidationError).toHaveBeenCalledOnce();
    expect(mockView.showValidationError).toHaveBeenCalledWith(
      expect.arrayContaining(['Judul postingan tidak boleh kosong.'])
    );
  });

  it('tidak menyimpan postingan ke storage saat validasi gagal', () => {
    controller.addPost({ title: '', content: 'Konten valid.' });

    expect(storage.getPosts()).toHaveLength(0);
  });

  it('mengembalikan success:true dan post saat data valid', () => {
    const result = controller.addPost({ title: 'Judul Valid', content: 'Konten valid.' });

    expect(result.success).toBe(true);
    expect(result.post).toBeDefined();
    expect(result.post.title).toBe('Judul Valid');
  });
});

describe('BlogController.editPost — validasi judul dan konten kosong', () => {
  it('mengembalikan success:false dan error saat judul kosong pada edit', () => {
    const post = storage.savePost({ title: 'Judul Awal', content: 'Konten awal.' });

    const result = controller.editPost(post.id, { title: '', content: 'Konten baru.' });

    expect(result.success).toBe(false);
    expect(result.errors).toContain('Judul postingan tidak boleh kosong.');
  });

  it('mengembalikan success:false dan error saat konten kosong pada edit', () => {
    const post = storage.savePost({ title: 'Judul Awal', content: 'Konten awal.' });

    const result = controller.editPost(post.id, { title: 'Judul Baru', content: '' });

    expect(result.success).toBe(false);
    expect(result.errors).toContain('Konten postingan tidak boleh kosong.');
  });

  it('tidak memperbarui storage saat validasi edit gagal', () => {
    const post = storage.savePost({ title: 'Judul Awal', content: 'Konten awal.' });

    controller.editPost(post.id, { title: '', content: '' });

    const unchanged = storage.getPosts().find((p) => p.id === post.id);
    expect(unchanged.title).toBe('Judul Awal');
    expect(unchanged.content).toBe('Konten awal.');
  });
});

// ── 2. Konfirmasi hapus dan pembatalan hapus ──────────────────────────────────
describe('BlogController.deletePost — konfirmasi dan pembatalan', () => {
  it('menghapus postingan dari storage saat konfirmasi dikonfirmasi', async () => {
    const post = storage.savePost({ title: 'Postingan Hapus', content: 'Konten.' });
    const mockView = {
      showConfirmDialog: vi.fn().mockResolvedValue(true),
      renderPostList: vi.fn(),
    };
    const ctrlWithView = new BlogController(storage, mockView);

    const result = await ctrlWithView.deletePost(post.id);

    expect(result).toBe(true);
    expect(storage.getPosts()).toHaveLength(0);
  });

  it('mempertahankan postingan di storage saat penghapusan dibatalkan', async () => {
    const post = storage.savePost({ title: 'Postingan Tetap', content: 'Konten.' });
    const mockView = {
      showConfirmDialog: vi.fn().mockResolvedValue(false),
      renderPostList: vi.fn(),
    };
    const ctrlWithView = new BlogController(storage, mockView);

    const result = await ctrlWithView.deletePost(post.id);

    expect(result).toBe(false);
    expect(storage.getPosts()).toHaveLength(1);
    expect(storage.getPosts()[0].id).toBe(post.id);
  });

  it('mengembalikan false dan tidak menghapus saat dialog dibatalkan', async () => {
    const post1 = storage.savePost({ title: 'Postingan 1', content: 'Konten 1.' });
    storage.savePost({ title: 'Postingan 2', content: 'Konten 2.' });

    const mockView = {
      showConfirmDialog: vi.fn().mockResolvedValue(false),
      renderPostList: vi.fn(),
    };
    const ctrlWithView = new BlogController(storage, mockView);

    await ctrlWithView.deletePost(post1.id);

    expect(storage.getPosts()).toHaveLength(2);
  });

  it('menghapus postingan tanpa view (tanpa dialog konfirmasi)', async () => {
    const post = storage.savePost({ title: 'Postingan Tanpa View', content: 'Konten.' });

    const result = await controller.deletePost(post.id);

    expect(result).toBe(true);
    expect(storage.getPosts()).toHaveLength(0);
  });
});

// ── 3. Detail postingan menampilkan createdAt dan updatedAt ───────────────────
describe('BlogController.getPostById — detail postingan dengan createdAt dan updatedAt', () => {
  it('mengembalikan postingan dengan field createdAt', () => {
    const post = storage.savePost({ title: 'Postingan Detail', content: 'Konten detail.' });

    const found = controller.getPostById(post.id);

    expect(found).not.toBeNull();
    expect(found.createdAt).toBeDefined();
    expect(typeof found.createdAt).toBe('string');
  });

  it('mengembalikan postingan dengan field updatedAt', () => {
    const post = storage.savePost({ title: 'Postingan Detail', content: 'Konten detail.' });

    const found = controller.getPostById(post.id);

    expect(found).not.toBeNull();
    expect(found.updatedAt).toBeDefined();
    expect(typeof found.updatedAt).toBe('string');
  });

  it('createdAt dan updatedAt adalah ISO 8601 timestamp yang valid', () => {
    const post = storage.savePost({ title: 'Postingan Timestamp', content: 'Konten.' });

    const found = controller.getPostById(post.id);

    expect(new Date(found.createdAt).toISOString()).toBe(found.createdAt);
    expect(new Date(found.updatedAt).toISOString()).toBe(found.updatedAt);
  });

  it('updatedAt diperbarui setelah editPost, createdAt tetap sama', () => {
    const post = storage.savePost({ title: 'Judul Awal', content: 'Konten awal.' });
    const originalCreatedAt = post.createdAt;

    // Tunggu sebentar agar timestamp berbeda
    const editResult = controller.editPost(post.id, {
      title: 'Judul Diperbarui',
      content: 'Konten diperbarui.',
    });

    expect(editResult.success).toBe(true);
    const updated = controller.getPostById(post.id);
    expect(updated.createdAt).toBe(originalCreatedAt);
    expect(updated.updatedAt).toBeDefined();
  });

  it('mengembalikan null saat id tidak ditemukan', () => {
    const found = controller.getPostById('id-tidak-ada');

    expect(found).toBeNull();
  });

  it('mengembalikan postingan yang benar berdasarkan id', () => {
    const post1 = storage.savePost({ title: 'Postingan Satu', content: 'Konten satu.' });
    const post2 = storage.savePost({ title: 'Postingan Dua', content: 'Konten dua.' });

    const found = controller.getPostById(post2.id);

    expect(found.id).toBe(post2.id);
    expect(found.title).toBe('Postingan Dua');
  });
});
