/**
 * main.js — Entry point aplikasi Book Tracker & Blog.
 * Menginisialisasi semua komponen dan menghubungkannya bersama.
 *
 * Requirements: 1.1, 1.2, 2.1, 2.3, 3.1, 3.3, 5.3, 6.1, 6.2,
 *               7.1, 7.3, 8.3, 8.4, 9.1, 9.2, 9.3
 */

import { StorageService } from './storageService.js';
import { BookTrackerController } from './bookTrackerController.js';
import { BlogController } from './blogController.js';
import { Router } from './router.js';
import { UI } from './ui.js';

// ─── Inisialisasi StorageService ─────────────────────────────────────────────

const storageService = new StorageService();

// Cek ketersediaan localStorage; tampilkan banner peringatan jika tidak tersedia
if (!storageService.isAvailable()) {
  const body = document.body;
  UI.showWarning(
    '⚠️ Browser Anda tidak mendukung penyimpanan lokal. Data tidak akan tersimpan setelah halaman ditutup.',
    body
  );
}

// ─── Elemen DOM utama ─────────────────────────────────────────────────────────

const appContainer = document.getElementById('app-container');

// ─── View adapters ────────────────────────────────────────────────────────────
// Setiap controller menerima objek view yang meneruskan panggilan ke UI helpers
// dengan container yang sesuai. Container di-resolve secara lazy (saat dipanggil)
// karena konten halaman di-render ulang setiap kali rute berubah.

const bookView = {
  renderBookList(books) {
    const container = document.getElementById('book-list-container');
    UI.renderBookList(books, container);
  },
  renderBookStats(stats) {
    const container = document.getElementById('book-stats-container');
    UI.renderBookStats(stats, container);
  },
  showValidationError(errors) {
    const container = document.getElementById('book-form-container');
    UI.showValidationError(errors, container);
  },
  showConfirmDialog(message) {
    return UI.showConfirmDialog(message);
  },
};

const blogView = {
  renderPostList(posts) {
    const container = document.getElementById('post-list-container');
    UI.renderPostList(posts, container);
  },
  showValidationError(errors) {
    const container = document.getElementById('post-form-container');
    UI.showValidationError(errors, container);
  },
  showConfirmDialog(message) {
    return UI.showConfirmDialog(message);
  },
};

// ─── Inisialisasi Controllers ─────────────────────────────────────────────────

const bookController = new BookTrackerController(storageService, bookView);
const blogController = new BlogController(storageService, blogView);

// ─── State filter buku (dipertahankan antar render) ───────────────────────────

let currentStatusFilter = 'semua';
let currentSearchQuery = '';

// ─── Fungsi render halaman ────────────────────────────────────────────────────

/**
 * Render halaman Book Tracker ke dalam #app-container.
 * Menampilkan statistik, form tambah buku, filter, pencarian, dan daftar buku.
 */
function renderBooksPage() {
  appContainer.innerHTML = `
    <section class="page page-books" id="page-books">
      <h1 class="page-title">📚 Book Tracker</h1>

      <!-- Statistik buku -->
      <div id="book-stats-container" class="stats-container"></div>

      <!-- Form tambah/edit buku -->
      <section class="form-section">
        <h2 class="section-title">Tambah Buku Baru</h2>
        <div id="book-form-container" class="form-container"></div>
      </section>

      <!-- Filter dan pencarian -->
      <section class="filter-section">
        <div class="filter-controls">
          <label for="status-filter" class="filter-label">Filter Status:</label>
          <select id="status-filter" class="form-select filter-select">
            <option value="semua">Semua</option>
            <option value="ingin-dibaca">Ingin Dibaca</option>
            <option value="sedang-dibaca">Sedang Dibaca</option>
            <option value="sudah-dibaca">Sudah Dibaca</option>
          </select>

          <label for="search-input" class="filter-label">Cari:</label>
          <input
            type="text"
            id="search-input"
            class="form-input search-input"
            placeholder="Cari judul atau penulis..."
          />
        </div>
      </section>

      <!-- Daftar buku -->
      <section class="list-section">
        <h2 class="section-title">Daftar Buku</h2>
        <div id="book-list-container" class="list-container"></div>
      </section>
    </section>
  `;

  // Render form kosong untuk tambah buku baru
  const bookFormContainer = document.getElementById('book-form-container');
  UI.renderBookForm(null, bookFormContainer);

  // Pulihkan nilai filter dan pencarian
  const statusFilter = document.getElementById('status-filter');
  const searchInput = document.getElementById('search-input');
  if (statusFilter) statusFilter.value = currentStatusFilter;
  if (searchInput) searchInput.value = currentSearchQuery;

  // Render daftar buku dengan filter yang aktif
  const books = bookController.filterBooks(currentStatusFilter, currentSearchQuery);
  const bookListContainer = document.getElementById('book-list-container');
  UI.renderBookList(books, bookListContainer);

  // Render statistik
  const stats = bookController.getStats();
  const bookStatsContainer = document.getElementById('book-stats-container');
  UI.renderBookStats(stats, bookStatsContainer);

  // Pasang event listeners untuk halaman buku
  attachBookEventListeners();
}

/**
 * Render halaman daftar Blog ke dalam #app-container.
 */
function renderBlogPage() {
  appContainer.innerHTML = `
    <section class="page page-blog" id="page-blog">
      <h1 class="page-title">✍️ Blog</h1>

      <!-- Form tambah postingan baru -->
      <section class="form-section">
        <h2 class="section-title">Tulis Postingan Baru</h2>
        <div id="post-form-container" class="form-container"></div>
      </section>

      <!-- Daftar postingan -->
      <section class="list-section">
        <h2 class="section-title">Semua Postingan</h2>
        <div id="post-list-container" class="list-container"></div>
      </section>
    </section>
  `;

  // Render form kosong untuk postingan baru
  const postFormContainer = document.getElementById('post-form-container');
  UI.renderPostForm(null, postFormContainer);

  // Render daftar postingan
  blogController.loadPosts();

  // Pasang event listeners untuk halaman blog
  attachBlogEventListeners();
}

/**
 * Render halaman detail postingan ke dalam #app-container.
 * @param {string} id - ID postingan yang akan ditampilkan
 */
function renderPostDetailPage(id) {
  appContainer.innerHTML = `
    <section class="page page-post-detail" id="page-post-detail">
      <a href="#/blog" class="btn btn-back">← Kembali ke Blog</a>
      <div id="post-detail-container" class="post-detail-wrapper"></div>
    </section>
  `;

  const post = blogController.getPostById(id);
  const postDetailContainer = document.getElementById('post-detail-container');
  UI.renderPostDetail(post, postDetailContainer);

  // Pasang event listeners untuk aksi di halaman detail
  attachPostDetailEventListeners(id);
}

// ─── Event Listeners: Buku ────────────────────────────────────────────────────

/**
 * Pasang semua event listener untuk halaman Book Tracker.
 * Menggunakan event delegation pada container daftar buku untuk tombol edit/hapus.
 */
function attachBookEventListeners() {
  // Form tambah/edit buku
  const bookFormContainer = document.getElementById('book-form-container');
  if (bookFormContainer) {
    bookFormContainer.addEventListener('submit', handleBookFormSubmit);
  }

  // Event delegation pada daftar buku untuk tombol edit dan hapus
  const bookListContainer = document.getElementById('book-list-container');
  if (bookListContainer) {
    bookListContainer.addEventListener('click', handleBookListClick);
  }

  // Filter status
  const statusFilter = document.getElementById('status-filter');
  if (statusFilter) {
    statusFilter.addEventListener('change', handleStatusFilterChange);
  }

  // Pencarian real-time
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', handleSearchInput);
  }
}

/**
 * Tangani submit form buku (tambah atau edit).
 * @param {Event} event
 */
function handleBookFormSubmit(event) {
  event.preventDefault();
  const form = event.target.closest('form');
  if (!form) return;

  const formData = {
    title: form.elements['title']?.value?.trim() || '',
    author: form.elements['author']?.value?.trim() || '',
    status: form.elements['status']?.value || 'ingin-dibaca',
  };

  // Rating opsional
  const ratingValue = form.elements['rating']?.value;
  if (ratingValue !== '' && ratingValue !== undefined) {
    const parsed = parseInt(ratingValue, 10);
    if (!isNaN(parsed)) {
      formData.rating = parsed;
    }
  }

  // Catatan opsional
  const notesValue = form.elements['notes']?.value;
  if (notesValue !== undefined) {
    formData.notes = notesValue;
  }

  const editId = form.dataset.id;

  if (editId) {
    // Mode edit
    const result = bookController.editBook(editId, formData);
    if (result.success) {
      // Kembali ke form tambah baru setelah edit berhasil
      const bookFormContainer = document.getElementById('book-form-container');
      UI.renderBookForm(null, bookFormContainer);
      bookFormContainer.addEventListener('submit', handleBookFormSubmit);

      // Perbarui daftar dan statistik
      const books = bookController.filterBooks(currentStatusFilter, currentSearchQuery);
      const bookListContainer = document.getElementById('book-list-container');
      UI.renderBookList(books, bookListContainer);
      if (bookListContainer) {
        bookListContainer.addEventListener('click', handleBookListClick);
      }
    }
  } else {
    // Mode tambah baru
    const result = bookController.addBook(formData);
    if (result.success) {
      // Reset form setelah berhasil
      form.reset();

      // Perbarui daftar dengan filter yang aktif
      const books = bookController.filterBooks(currentStatusFilter, currentSearchQuery);
      const bookListContainer = document.getElementById('book-list-container');
      UI.renderBookList(books, bookListContainer);
      if (bookListContainer) {
        bookListContainer.addEventListener('click', handleBookListClick);
      }
    }
  }
}

/**
 * Tangani klik pada daftar buku (event delegation untuk tombol edit dan hapus).
 * @param {Event} event
 */
function handleBookListClick(event) {
  const btn = event.target.closest('[data-action]');
  if (!btn) return;

  const action = btn.dataset.action;
  const id = btn.dataset.id;
  if (!id) return;

  if (action === 'delete') {
    bookController.deleteBook(id).then(() => {
      // Setelah hapus, perbarui daftar dengan filter yang aktif
      const books = bookController.filterBooks(currentStatusFilter, currentSearchQuery);
      const bookListContainer = document.getElementById('book-list-container');
      UI.renderBookList(books, bookListContainer);
      if (bookListContainer) {
        bookListContainer.addEventListener('click', handleBookListClick);
      }
    });
  } else if (action === 'edit') {
    // Ambil data buku dan tampilkan form edit
    const books = storageService.getBooks();
    const book = books.find((b) => b.id === id);
    if (book) {
      const bookFormContainer = document.getElementById('book-form-container');
      UI.renderBookForm(book, bookFormContainer);
      bookFormContainer.addEventListener('submit', handleBookFormSubmit);

      // Scroll ke form
      bookFormContainer.scrollIntoView({ behavior: 'smooth' });
    }
  }
}

/**
 * Tangani perubahan filter status.
 * @param {Event} event
 */
function handleStatusFilterChange(event) {
  currentStatusFilter = event.target.value;
  const books = bookController.filterBooks(currentStatusFilter, currentSearchQuery);
  const bookListContainer = document.getElementById('book-list-container');
  UI.renderBookList(books, bookListContainer);
  if (bookListContainer) {
    bookListContainer.addEventListener('click', handleBookListClick);
  }
}

/**
 * Tangani input pencarian real-time.
 * @param {Event} event
 */
function handleSearchInput(event) {
  currentSearchQuery = event.target.value;
  const books = bookController.filterBooks(currentStatusFilter, currentSearchQuery);
  const bookListContainer = document.getElementById('book-list-container');
  UI.renderBookList(books, bookListContainer);
  if (bookListContainer) {
    bookListContainer.addEventListener('click', handleBookListClick);
  }
}

// ─── Event Listeners: Blog ────────────────────────────────────────────────────

/**
 * Pasang semua event listener untuk halaman Blog.
 */
function attachBlogEventListeners() {
  // Form tambah/edit postingan
  const postFormContainer = document.getElementById('post-form-container');
  if (postFormContainer) {
    postFormContainer.addEventListener('submit', handlePostFormSubmit);
  }

  // Event delegation pada daftar postingan untuk tombol edit dan hapus
  const postListContainer = document.getElementById('post-list-container');
  if (postListContainer) {
    postListContainer.addEventListener('click', handlePostListClick);
  }
}

/**
 * Tangani submit form postingan (tambah atau edit).
 * @param {Event} event
 */
function handlePostFormSubmit(event) {
  event.preventDefault();
  const form = event.target.closest('form');
  if (!form) return;

  const formData = {
    title: form.elements['title']?.value?.trim() || '',
    content: form.elements['content']?.value?.trim() || '',
  };

  const editId = form.dataset.id;

  if (editId) {
    // Mode edit
    const result = blogController.editPost(editId, formData);
    if (result.success) {
      // Kembali ke form tambah baru setelah edit berhasil
      const postFormContainer = document.getElementById('post-form-container');
      UI.renderPostForm(null, postFormContainer);
      postFormContainer.addEventListener('submit', handlePostFormSubmit);

      // Perbarui daftar postingan
      const postListContainer = document.getElementById('post-list-container');
      if (postListContainer) {
        postListContainer.addEventListener('click', handlePostListClick);
      }
    }
  } else {
    // Mode tambah baru
    const result = blogController.addPost(formData);
    if (result.success) {
      // Reset form setelah berhasil
      form.reset();

      // Perbarui daftar postingan
      const postListContainer = document.getElementById('post-list-container');
      if (postListContainer) {
        postListContainer.addEventListener('click', handlePostListClick);
      }
    }
  }
}

/**
 * Tangani klik pada daftar postingan (event delegation untuk tombol edit dan hapus).
 * @param {Event} event
 */
function handlePostListClick(event) {
  const btn = event.target.closest('[data-action]');
  if (!btn) return;

  const action = btn.dataset.action;
  const id = btn.dataset.id;
  if (!id) return;

  if (action === 'delete') {
    blogController.deletePost(id).then(() => {
      const postListContainer = document.getElementById('post-list-container');
      if (postListContainer) {
        postListContainer.addEventListener('click', handlePostListClick);
      }
    });
  } else if (action === 'edit') {
    // Ambil data postingan dan tampilkan form edit
    const post = blogController.getPostById(id);
    if (post) {
      const postFormContainer = document.getElementById('post-form-container');
      UI.renderPostForm(post, postFormContainer);
      postFormContainer.addEventListener('submit', handlePostFormSubmit);

      // Scroll ke form
      postFormContainer.scrollIntoView({ behavior: 'smooth' });
    }
  }
}

/**
 * Pasang event listeners untuk halaman detail postingan.
 * @param {string} postId - ID postingan yang sedang ditampilkan
 */
function attachPostDetailEventListeners(postId) {
  const postDetailContainer = document.getElementById('post-detail-container');
  if (!postDetailContainer) return;

  postDetailContainer.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-action]');
    if (!btn) return;

    const action = btn.dataset.action;
    const id = btn.dataset.id || postId;

    if (action === 'delete') {
      blogController.deletePost(id).then((deleted) => {
        if (deleted) {
          // Navigasi kembali ke daftar blog setelah hapus
          router.navigate('#/blog');
        }
      });
    } else if (action === 'edit') {
      // Tampilkan form edit di halaman detail
      const post = blogController.getPostById(id);
      if (post) {
        postDetailContainer.innerHTML = '';
        const formWrapper = document.createElement('div');
        formWrapper.id = 'post-form-container';
        postDetailContainer.appendChild(formWrapper);
        UI.renderPostForm(post, formWrapper);
        formWrapper.addEventListener('submit', (e) => {
          e.preventDefault();
          const form = e.target.closest('form');
          if (!form) return;
          const formData = {
            title: form.elements['title']?.value?.trim() || '',
            content: form.elements['content']?.value?.trim() || '',
          };
          const result = blogController.editPost(id, formData);
          if (result.success) {
            // Render ulang detail postingan yang sudah diperbarui
            renderPostDetailPage(id);
          }
        });
      }
    }
  });
}

// ─── Inisialisasi Router ──────────────────────────────────────────────────────

const router = new Router({
  '#/books': () => renderBooksPage(),
  '#/blog': () => renderBlogPage(),
  '#/blog/:id': ({ id }) => renderPostDetailPage(id),
});

// Mulai aplikasi
router.init();

console.log('[App] Book Tracker & Blog berhasil diinisialisasi.');
