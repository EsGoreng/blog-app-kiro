/**
 * Unit tests untuk UI helpers (src/ui.js)
 * Requirements: 1.1, 1.4, 4.6, 5.1, 5.2, 6.4, 6.5, 9.2
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { UI } from '../ui.js';

// Helper: buat container div baru sebelum setiap test
let container;
beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
});

// ─────────────────────────────────────────────────────────────────────────────
// renderBookList
// Requirements: 1.1, 1.4
// ─────────────────────────────────────────────────────────────────────────────
describe('UI.renderBookList', () => {
  it('menampilkan pesan kosong jika array buku kosong', () => {
    UI.renderBookList([], container);

    const msg = container.querySelector('.empty-message');
    expect(msg).not.toBeNull();
    expect(msg.textContent).toBe('Tidak ada buku yang ditemukan');
  });

  it('menampilkan pesan kosong jika books null', () => {
    UI.renderBookList(null, container);

    const msg = container.querySelector('.empty-message');
    expect(msg).not.toBeNull();
  });

  it('merender judul buku dengan benar', () => {
    const books = [{ id: '1', title: 'Laskar Pelangi', author: 'Andrea Hirata', status: 'sudah-dibaca' }];
    UI.renderBookList(books, container);

    const title = container.querySelector('.book-title');
    expect(title).not.toBeNull();
    expect(title.textContent).toBe('Laskar Pelangi');
  });

  it('merender penulis buku dengan benar', () => {
    const books = [{ id: '1', title: 'Laskar Pelangi', author: 'Andrea Hirata', status: 'sudah-dibaca' }];
    UI.renderBookList(books, container);

    const author = container.querySelector('.book-author');
    expect(author).not.toBeNull();
    expect(author.textContent).toBe('Andrea Hirata');
  });

  it('merender status badge dengan label yang benar', () => {
    const books = [{ id: '1', title: 'Buku A', author: 'Penulis A', status: 'sedang-dibaca' }];
    UI.renderBookList(books, container);

    const badge = container.querySelector('.book-status');
    expect(badge).not.toBeNull();
    expect(badge.textContent).toBe('Sedang Dibaca');
    expect(badge.classList.contains('status-sedang-dibaca')).toBe(true);
  });

  it('merender tombol edit dan hapus untuk setiap buku', () => {
    const books = [{ id: '42', title: 'Buku B', author: 'Penulis B', status: 'ingin-dibaca' }];
    UI.renderBookList(books, container);

    const editBtn = container.querySelector('[data-action="edit"]');
    const deleteBtn = container.querySelector('[data-action="delete"]');

    expect(editBtn).not.toBeNull();
    expect(editBtn.dataset.id).toBe('42');
    expect(deleteBtn).not.toBeNull();
    expect(deleteBtn.dataset.id).toBe('42');
  });

  it('merender semua buku dalam daftar', () => {
    const books = [
      { id: '1', title: 'Buku A', author: 'Penulis A', status: 'ingin-dibaca' },
      { id: '2', title: 'Buku B', author: 'Penulis B', status: 'sedang-dibaca' },
      { id: '3', title: 'Buku C', author: 'Penulis C', status: 'sudah-dibaca' },
    ];
    UI.renderBookList(books, container);

    const items = container.querySelectorAll('.book-item');
    expect(items).toHaveLength(3);
  });

  it('merender rating jika tersedia', () => {
    const books = [{ id: '1', title: 'Buku A', author: 'Penulis A', status: 'sudah-dibaca', rating: 4 }];
    UI.renderBookList(books, container);

    const rating = container.querySelector('.book-rating');
    expect(rating).not.toBeNull();
    expect(rating.textContent).toContain('4');
  });

  it('tidak merender rating jika tidak tersedia', () => {
    const books = [{ id: '1', title: 'Buku A', author: 'Penulis A', status: 'ingin-dibaca' }];
    UI.renderBookList(books, container);

    const rating = container.querySelector('.book-rating');
    expect(rating).toBeNull();
  });

  it('tidak melakukan apa-apa jika container null', () => {
    // Tidak boleh throw
    expect(() => UI.renderBookList([], null)).not.toThrow();
  });

  it('menghapus konten container sebelumnya sebelum render ulang', () => {
    container.innerHTML = '<p>Konten lama</p>';
    UI.renderBookList([], container);

    expect(container.querySelector('p')?.textContent).not.toBe('Konten lama');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// renderBookForm
// Requirements: 1.1, 4.6
// ─────────────────────────────────────────────────────────────────────────────
describe('UI.renderBookForm', () => {
  it('merender form kosong jika book null', () => {
    UI.renderBookForm(null, container);

    const form = container.querySelector('#book-form');
    expect(form).not.toBeNull();

    const titleInput = container.querySelector('#book-title');
    expect(titleInput.value).toBe('');

    const authorInput = container.querySelector('#book-author');
    expect(authorInput.value).toBe('');
  });

  it('mengisi field judul dengan data buku yang diberikan', () => {
    const book = { id: '1', title: 'Bumi Manusia', author: 'Pramoedya', status: 'sudah-dibaca' };
    UI.renderBookForm(book, container);

    const titleInput = container.querySelector('#book-title');
    expect(titleInput.value).toBe('Bumi Manusia');
  });

  it('mengisi field penulis dengan data buku yang diberikan', () => {
    const book = { id: '1', title: 'Bumi Manusia', author: 'Pramoedya', status: 'sudah-dibaca' };
    UI.renderBookForm(book, container);

    const authorInput = container.querySelector('#book-author');
    expect(authorInput.value).toBe('Pramoedya');
  });

  it('memilih opsi status yang sesuai dengan data buku', () => {
    const book = { id: '1', title: 'Buku A', author: 'Penulis A', status: 'sedang-dibaca' };
    UI.renderBookForm(book, container);

    const statusSelect = container.querySelector('#book-status');
    expect(statusSelect.value).toBe('sedang-dibaca');
  });

  it('mengisi field rating jika tersedia', () => {
    const book = { id: '1', title: 'Buku A', author: 'Penulis A', status: 'sudah-dibaca', rating: 3 };
    UI.renderBookForm(book, container);

    const ratingInput = container.querySelector('#book-rating');
    expect(ratingInput.value).toBe('3');
  });

  it('mengisi field catatan jika tersedia', () => {
    const book = { id: '1', title: 'Buku A', author: 'Penulis A', status: 'sudah-dibaca', notes: 'Buku yang bagus' };
    UI.renderBookForm(book, container);

    const notesTextarea = container.querySelector('#book-notes');
    expect(notesTextarea.value).toBe('Buku yang bagus');
  });

  it('tombol submit bertuliskan "Simpan Perubahan" saat edit', () => {
    const book = { id: '1', title: 'Buku A', author: 'Penulis A', status: 'ingin-dibaca' };
    UI.renderBookForm(book, container);

    const submitBtn = container.querySelector('button[type="submit"]');
    expect(submitBtn.textContent).toBe('Simpan Perubahan');
  });

  it('tombol submit bertuliskan "Tambah Buku" saat tambah baru', () => {
    UI.renderBookForm(null, container);

    const submitBtn = container.querySelector('button[type="submit"]');
    expect(submitBtn.textContent).toBe('Tambah Buku');
  });

  it('form memiliki data-id saat edit buku', () => {
    const book = { id: 'abc123', title: 'Buku A', author: 'Penulis A', status: 'ingin-dibaca' };
    UI.renderBookForm(book, container);

    const form = container.querySelector('#book-form');
    expect(form.dataset.id).toBe('abc123');
  });

  it('tidak melakukan apa-apa jika container null', () => {
    expect(() => UI.renderBookForm(null, null)).not.toThrow();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// renderBookStats
// Requirements: 5.1, 5.2
// ─────────────────────────────────────────────────────────────────────────────
describe('UI.renderBookStats', () => {
  it('menampilkan angka total buku yang benar', () => {
    const stats = { total: 10, inginDibaca: 3, sedangDibaca: 4, sudahDibaca: 3 };
    UI.renderBookStats(stats, container);

    const statCards = container.querySelectorAll('.stat-card');
    const totalCard = container.querySelector('.stat-total');
    expect(totalCard).not.toBeNull();
    expect(totalCard.querySelector('.stat-value').textContent).toBe('10');
  });

  it('menampilkan angka ingin dibaca yang benar', () => {
    const stats = { total: 5, inginDibaca: 2, sedangDibaca: 1, sudahDibaca: 2 };
    UI.renderBookStats(stats, container);

    const inginCard = container.querySelector('.stat-ingin');
    expect(inginCard).not.toBeNull();
    expect(inginCard.querySelector('.stat-value').textContent).toBe('2');
  });

  it('menampilkan angka sedang dibaca yang benar', () => {
    const stats = { total: 5, inginDibaca: 2, sedangDibaca: 1, sudahDibaca: 2 };
    UI.renderBookStats(stats, container);

    const sedangCard = container.querySelector('.stat-sedang');
    expect(sedangCard).not.toBeNull();
    expect(sedangCard.querySelector('.stat-value').textContent).toBe('1');
  });

  it('menampilkan angka sudah dibaca yang benar', () => {
    const stats = { total: 5, inginDibaca: 2, sedangDibaca: 1, sudahDibaca: 2 };
    UI.renderBookStats(stats, container);

    const sudahCard = container.querySelector('.stat-sudah');
    expect(sudahCard).not.toBeNull();
    expect(sudahCard.querySelector('.stat-value').textContent).toBe('2');
  });

  it('menampilkan empat kartu statistik', () => {
    const stats = { total: 0, inginDibaca: 0, sedangDibaca: 0, sudahDibaca: 0 };
    UI.renderBookStats(stats, container);

    const cards = container.querySelectorAll('.stat-card');
    expect(cards).toHaveLength(4);
  });

  it('menampilkan nol dengan benar untuk semua kategori', () => {
    const stats = { total: 0, inginDibaca: 0, sedangDibaca: 0, sudahDibaca: 0 };
    UI.renderBookStats(stats, container);

    const values = container.querySelectorAll('.stat-value');
    for (const v of values) {
      expect(v.textContent).toBe('0');
    }
  });

  it('tidak melakukan apa-apa jika container null', () => {
    expect(() => UI.renderBookStats({ total: 0, inginDibaca: 0, sedangDibaca: 0, sudahDibaca: 0 }, null)).not.toThrow();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// renderPostList
// Requirements: 6.4
// ─────────────────────────────────────────────────────────────────────────────
describe('UI.renderPostList', () => {
  it('menampilkan pesan kosong jika array postingan kosong', () => {
    UI.renderPostList([], container);

    const msg = container.querySelector('.empty-message');
    expect(msg).not.toBeNull();
    expect(msg.textContent).toBe('Tidak ada postingan yang ditemukan');
  });

  it('menampilkan pesan kosong jika posts null', () => {
    UI.renderPostList(null, container);

    const msg = container.querySelector('.empty-message');
    expect(msg).not.toBeNull();
  });

  it('merender judul postingan dengan benar', () => {
    const posts = [{ id: '1', title: 'Postingan Pertama', createdAt: '2024-01-15T10:00:00.000Z' }];
    UI.renderPostList(posts, container);

    const title = container.querySelector('.post-title');
    expect(title).not.toBeNull();
    expect(title.textContent).toBe('Postingan Pertama');
  });

  it('merender tanggal postingan dengan benar', () => {
    const isoDate = '2024-01-15T10:00:00.000Z';
    const posts = [{ id: '1', title: 'Postingan Pertama', createdAt: isoDate }];
    UI.renderPostList(posts, container);

    const dateEl = container.querySelector('.post-date');
    expect(dateEl).not.toBeNull();
    expect(dateEl.dateTime).toBe(isoDate);
    // Teks tanggal harus ada (tidak kosong)
    expect(dateEl.textContent.trim().length).toBeGreaterThan(0);
  });

  it('merender semua postingan dalam daftar', () => {
    const posts = [
      { id: '1', title: 'Post A', createdAt: '2024-01-01T00:00:00.000Z' },
      { id: '2', title: 'Post B', createdAt: '2024-01-02T00:00:00.000Z' },
      { id: '3', title: 'Post C', createdAt: '2024-01-03T00:00:00.000Z' },
    ];
    UI.renderPostList(posts, container);

    const items = container.querySelectorAll('.post-item');
    expect(items).toHaveLength(3);
  });

  it('merender tombol edit dan hapus untuk setiap postingan', () => {
    const posts = [{ id: '99', title: 'Post Test', createdAt: '2024-01-01T00:00:00.000Z' }];
    UI.renderPostList(posts, container);

    const editBtn = container.querySelector('[data-action="edit"]');
    const deleteBtn = container.querySelector('[data-action="delete"]');

    expect(editBtn).not.toBeNull();
    expect(editBtn.dataset.id).toBe('99');
    expect(deleteBtn).not.toBeNull();
    expect(deleteBtn.dataset.id).toBe('99');
  });

  it('merender link ke halaman detail postingan', () => {
    const posts = [{ id: '5', title: 'Post Link', createdAt: '2024-01-01T00:00:00.000Z' }];
    UI.renderPostList(posts, container);

    const link = container.querySelector('.post-link');
    expect(link).not.toBeNull();
    expect(link.getAttribute('href')).toBe('#/blog/5');
  });

  it('urutan postingan sesuai urutan array yang diberikan', () => {
    // renderPostList menampilkan sesuai urutan yang diberikan (pengurutan dilakukan di controller)
    const posts = [
      { id: '3', title: 'Post Terbaru', createdAt: '2024-03-01T00:00:00.000Z' },
      { id: '2', title: 'Post Tengah', createdAt: '2024-02-01T00:00:00.000Z' },
      { id: '1', title: 'Post Lama', createdAt: '2024-01-01T00:00:00.000Z' },
    ];
    UI.renderPostList(posts, container);

    const titles = container.querySelectorAll('.post-title');
    expect(titles[0].textContent).toBe('Post Terbaru');
    expect(titles[1].textContent).toBe('Post Tengah');
    expect(titles[2].textContent).toBe('Post Lama');
  });

  it('tidak melakukan apa-apa jika container null', () => {
    expect(() => UI.renderPostList([], null)).not.toThrow();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// renderPostDetail
// Requirements: 6.5
// ─────────────────────────────────────────────────────────────────────────────
describe('UI.renderPostDetail', () => {
  it('menampilkan pesan error jika post null', () => {
    UI.renderPostDetail(null, container);

    const errorMsg = container.querySelector('.error-message');
    expect(errorMsg).not.toBeNull();
    expect(errorMsg.textContent).toContain('tidak ditemukan');
  });

  it('merender judul postingan dengan benar', () => {
    const post = {
      id: '1',
      title: 'Judul Detail',
      content: 'Isi konten',
      createdAt: '2024-01-10T08:00:00.000Z',
      updatedAt: '2024-01-12T09:00:00.000Z',
    };
    UI.renderPostDetail(post, container);

    const title = container.querySelector('.post-detail-title');
    expect(title).not.toBeNull();
    expect(title.textContent).toBe('Judul Detail');
  });

  it('merender konten postingan dengan benar', () => {
    const post = {
      id: '1',
      title: 'Judul',
      content: 'Ini adalah konten postingan yang panjang.',
      createdAt: '2024-01-10T08:00:00.000Z',
      updatedAt: '2024-01-12T09:00:00.000Z',
    };
    UI.renderPostDetail(post, container);

    const content = container.querySelector('.post-content');
    expect(content).not.toBeNull();
    expect(content.textContent).toBe('Ini adalah konten postingan yang panjang.');
  });

  it('merender tanggal dibuat (createdAt)', () => {
    const isoCreated = '2024-01-10T08:00:00.000Z';
    const post = {
      id: '1',
      title: 'Judul',
      content: 'Konten',
      createdAt: isoCreated,
      updatedAt: '2024-01-12T09:00:00.000Z',
    };
    UI.renderPostDetail(post, container);

    const createdEl = container.querySelector('.post-created-at');
    expect(createdEl).not.toBeNull();
    expect(createdEl.dateTime).toBe(isoCreated);
    expect(createdEl.textContent).toContain('Dibuat');
  });

  it('merender tanggal diperbarui (updatedAt)', () => {
    const isoUpdated = '2024-01-12T09:00:00.000Z';
    const post = {
      id: '1',
      title: 'Judul',
      content: 'Konten',
      createdAt: '2024-01-10T08:00:00.000Z',
      updatedAt: isoUpdated,
    };
    UI.renderPostDetail(post, container);

    const updatedEl = container.querySelector('.post-updated-at');
    expect(updatedEl).not.toBeNull();
    expect(updatedEl.dateTime).toBe(isoUpdated);
    expect(updatedEl.textContent).toContain('Diperbarui');
  });

  it('merender tombol edit dan hapus', () => {
    const post = {
      id: '77',
      title: 'Judul',
      content: 'Konten',
      createdAt: '2024-01-10T08:00:00.000Z',
      updatedAt: '2024-01-10T08:00:00.000Z',
    };
    UI.renderPostDetail(post, container);

    const editBtn = container.querySelector('[data-action="edit"]');
    const deleteBtn = container.querySelector('[data-action="delete"]');

    expect(editBtn).not.toBeNull();
    expect(editBtn.dataset.id).toBe('77');
    expect(deleteBtn).not.toBeNull();
    expect(deleteBtn.dataset.id).toBe('77');
  });

  it('merender semua field termasuk updatedAt', () => {
    const post = {
      id: '1',
      title: 'Judul Lengkap',
      content: 'Konten lengkap',
      createdAt: '2024-01-10T08:00:00.000Z',
      updatedAt: '2024-01-15T12:00:00.000Z',
    };
    UI.renderPostDetail(post, container);

    // Semua field harus ada
    expect(container.querySelector('.post-detail-title')).not.toBeNull();
    expect(container.querySelector('.post-content')).not.toBeNull();
    expect(container.querySelector('.post-created-at')).not.toBeNull();
    expect(container.querySelector('.post-updated-at')).not.toBeNull();
  });

  it('tidak melakukan apa-apa jika container null', () => {
    const post = { id: '1', title: 'Judul', content: 'Konten', createdAt: '', updatedAt: '' };
    expect(() => UI.renderPostDetail(post, null)).not.toThrow();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// showValidationError
// Requirements: 1.4
// ─────────────────────────────────────────────────────────────────────────────
describe('UI.showValidationError', () => {
  it('menampilkan semua pesan error yang diberikan', () => {
    const errors = ['Judul wajib diisi', 'Penulis wajib diisi', 'Status wajib dipilih'];
    UI.showValidationError(errors, container);

    const items = container.querySelectorAll('.error-item');
    expect(items).toHaveLength(3);
    expect(items[0].textContent).toBe('Judul wajib diisi');
    expect(items[1].textContent).toBe('Penulis wajib diisi');
    expect(items[2].textContent).toBe('Status wajib dipilih');
  });

  it('menampilkan satu pesan error', () => {
    UI.showValidationError(['Judul wajib diisi'], container);

    const items = container.querySelectorAll('.error-item');
    expect(items).toHaveLength(1);
    expect(items[0].textContent).toBe('Judul wajib diisi');
  });

  it('tidak menampilkan apa-apa jika errors kosong', () => {
    UI.showValidationError([], container);

    const errorContainer = container.querySelector('.validation-errors');
    expect(errorContainer).toBeNull();
  });

  it('tidak menampilkan apa-apa jika errors null', () => {
    UI.showValidationError(null, container);

    const errorContainer = container.querySelector('.validation-errors');
    expect(errorContainer).toBeNull();
  });

  it('menghapus pesan validasi sebelumnya sebelum menampilkan yang baru', () => {
    UI.showValidationError(['Error pertama'], container);
    UI.showValidationError(['Error kedua'], container);

    const errorContainers = container.querySelectorAll('.validation-errors');
    expect(errorContainers).toHaveLength(1);

    const items = container.querySelectorAll('.error-item');
    expect(items).toHaveLength(1);
    expect(items[0].textContent).toBe('Error kedua');
  });

  it('container error memiliki role="alert" untuk aksesibilitas', () => {
    UI.showValidationError(['Error'], container);

    const errorContainer = container.querySelector('.validation-errors');
    expect(errorContainer.getAttribute('role')).toBe('alert');
  });

  it('menyisipkan error di awal container (sebelum konten lain)', () => {
    container.innerHTML = '<p id="existing">Konten yang ada</p>';
    UI.showValidationError(['Error'], container);

    const firstChild = container.firstChild;
    expect(firstChild.classList.contains('validation-errors')).toBe(true);
  });

  it('tidak melakukan apa-apa jika container null', () => {
    expect(() => UI.showValidationError(['Error'], null)).not.toThrow();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// highlightNavLink
// Requirements: 9.2
// ─────────────────────────────────────────────────────────────────────────────
describe('UI.highlightNavLink', () => {
  let nav;

  beforeEach(() => {
    // Buat elemen navigasi dengan beberapa tautan
    nav = document.createElement('nav');
    nav.innerHTML = `
      <a class="nav-link" data-hash="#/books" href="#/books">Books</a>
      <a class="nav-link" data-hash="#/blog" href="#/blog">Blog</a>
    `;
    document.body.appendChild(nav);
  });

  it('menambahkan class "active" ke tautan yang cocok dengan hash', () => {
    UI.highlightNavLink('#/books');

    const booksLink = nav.querySelector('[data-hash="#/books"]');
    expect(booksLink.classList.contains('active')).toBe(true);
  });

  it('menghapus class "active" dari tautan yang tidak cocok', () => {
    // Tambahkan active ke semua dulu
    nav.querySelectorAll('.nav-link').forEach((l) => l.classList.add('active'));

    UI.highlightNavLink('#/books');

    const blogLink = nav.querySelector('[data-hash="#/blog"]');
    expect(blogLink.classList.contains('active')).toBe(false);
  });

  it('menyorot tautan blog saat hash adalah #/blog', () => {
    UI.highlightNavLink('#/blog');

    const blogLink = nav.querySelector('[data-hash="#/blog"]');
    const booksLink = nav.querySelector('[data-hash="#/books"]');

    expect(blogLink.classList.contains('active')).toBe(true);
    expect(booksLink.classList.contains('active')).toBe(false);
  });

  it('tidak ada tautan yang aktif jika hash tidak cocok dengan tautan manapun', () => {
    UI.highlightNavLink('#/unknown');

    const activeLinks = nav.querySelectorAll('.nav-link.active');
    expect(activeLinks).toHaveLength(0);
  });

  it('mendukung hash yang lebih spesifik (startsWith)', () => {
    // Hash #/blog/123 harus menyorot tautan #/blog
    UI.highlightNavLink('#/blog/123');

    const blogLink = nav.querySelector('[data-hash="#/blog"]');
    expect(blogLink.classList.contains('active')).toBe(true);
  });

  it('tidak throw jika tidak ada nav-link di DOM', () => {
    // Hapus semua nav-link
    nav.remove();
    expect(() => UI.highlightNavLink('#/books')).not.toThrow();
  });
});
