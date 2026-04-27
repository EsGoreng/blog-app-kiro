import { Validator } from './validator.js';

/**
 * BookTrackerController — mengelola logika bisnis Book Tracker.
 * Menggunakan arsitektur MVC-lite: controller menghubungkan StorageService (model)
 * dengan view (UI helpers).
 *
 * View bersifat opsional/injectable untuk kemudahan pengujian.
 */
export class BookTrackerController {
  /**
   * @param {import('./storageService.js').StorageService} storageService
   * @param {object|null} [view] - Objek UI helpers (opsional, untuk testability)
   */
  constructor(storageService, view = null) {
    this.storageService = storageService;
    this.view = view;
  }

  /**
   * Mengambil semua buku dari storage dan me-render ke view.
   * Requirements: 1.4, 8.3
   */
  loadBooks() {
    const books = this.storageService.getBooks();
    if (this.view) {
      this.view.renderBookList(books);
      const stats = this.getStats(books);
      this.view.renderBookStats(stats);
    }
    return books;
  }

  /**
   * Memvalidasi formData, menyimpan buku baru, lalu me-render ulang.
   * Mengembalikan { success: true, book } jika berhasil,
   * atau { success: false, errors } jika validasi gagal.
   *
   * Requirements: 1.2, 1.3, 1.5, 4.3, 4.4, 4.5
   *
   * @param {{ title: string, author: string, status: string, rating?: number, notes?: string }} formData
   * @returns {{ success: boolean, book?: object, errors?: string[] }}
   */
  addBook(formData) {
    const validation = Validator.validateBook(formData);
    if (!validation.valid) {
      if (this.view && this.view.showValidationError) {
        this.view.showValidationError(validation.errors);
      }
      return { success: false, errors: validation.errors };
    }

    const book = this.storageService.saveBook(formData);
    this.loadBooks();
    return { success: true, book };
  }

  /**
   * Memvalidasi formData, memperbarui buku yang ada, lalu me-render ulang.
   * Mengembalikan { success: true, book } jika berhasil,
   * atau { success: false, errors } jika validasi gagal atau buku tidak ditemukan.
   *
   * Requirements: 2.1, 2.2
   *
   * @param {string} id
   * @param {{ title: string, author: string, status: string, rating?: number, notes?: string }} formData
   * @returns {{ success: boolean, book?: object, errors?: string[] }}
   */
  editBook(id, formData) {
    const validation = Validator.validateBook(formData);
    if (!validation.valid) {
      if (this.view && this.view.showValidationError) {
        this.view.showValidationError(validation.errors);
      }
      return { success: false, errors: validation.errors };
    }

    const book = this.storageService.updateBook(id, formData);
    if (!book) {
      const errors = ['Buku tidak ditemukan.'];
      if (this.view && this.view.showValidationError) {
        this.view.showValidationError(errors);
      }
      return { success: false, errors };
    }

    this.loadBooks();
    return { success: true, book };
  }

  /**
   * Menampilkan dialog konfirmasi, lalu menghapus buku jika dikonfirmasi.
   * Me-render ulang setelah penghapusan.
   *
   * Requirements: 2.3, 2.4, 2.5
   *
   * @param {string} id
   * @returns {Promise<boolean>} true jika buku berhasil dihapus, false jika dibatalkan.
   */
  async deleteBook(id) {
    if (this.view && this.view.showConfirmDialog) {
      const confirmed = await this.view.showConfirmDialog(
        'Apakah Anda yakin ingin menghapus buku ini?'
      );
      if (!confirmed) {
        return false;
      }
    }

    const deleted = this.storageService.deleteBook(id);
    if (deleted) {
      this.loadBooks();
    }
    return deleted;
  }

  /**
   * Memfilter buku berdasarkan status dan/atau query teks.
   *
   * - Jika status bukan 'semua', filter berdasarkan kecocokan status yang tepat.
   * - Jika query non-empty, filter berdasarkan kecocokan case-insensitive pada judul ATAU penulis.
   *
   * Menerima parameter books opsional untuk kemudahan pengujian (pure computation).
   * Jika books null, mengambil dari storage.
   *
   * Requirements: 3.2, 3.4, 3.5
   *
   * @param {string} status - Status filter: 'semua' | 'ingin-dibaca' | 'sedang-dibaca' | 'sudah-dibaca'
   * @param {string} query - Teks pencarian (case-insensitive)
   * @param {object[]|null} [books=null] - Array buku opsional (untuk testability)
   * @returns {object[]} Array buku yang sudah difilter
   */
  filterBooks(status, query, books = null) {
    const allBooks = books !== null ? books : this.storageService.getBooks();

    let filtered = allBooks;

    // Filter berdasarkan status (jika bukan 'semua')
    if (status && status !== 'semua') {
      filtered = filtered.filter((book) => book.status === status);
    }

    // Filter berdasarkan query teks (case-insensitive, judul atau penulis)
    if (query && query.trim().length > 0) {
      const lowerQuery = query.trim().toLowerCase();
      filtered = filtered.filter(
        (book) =>
          (book.title && book.title.toLowerCase().includes(lowerQuery)) ||
          (book.author && book.author.toLowerCase().includes(lowerQuery))
      );
    }

    return filtered;
  }

  /**
   * Menghitung statistik dari semua buku di storage.
   *
   * Menerima parameter books opsional untuk kemudahan pengujian (pure computation).
   * Jika books null, mengambil dari storage.
   *
   * Requirements: 5.1, 5.2, 5.3
   *
   * @param {object[]|null} [books=null] - Array buku opsional (untuk testability)
   * @returns {{ total: number, inginDibaca: number, sedangDibaca: number, sudahDibaca: number }}
   */
  getStats(books = null) {
    const allBooks = books !== null ? books : this.storageService.getBooks();

    return {
      total: allBooks.length,
      inginDibaca: allBooks.filter((b) => b.status === 'ingin-dibaca').length,
      sedangDibaca: allBooks.filter((b) => b.status === 'sedang-dibaca').length,
      sudahDibaca: allBooks.filter((b) => b.status === 'sudah-dibaca').length,
    };
  }
}
