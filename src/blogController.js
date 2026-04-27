import { Validator } from './validator.js';

/**
 * BlogController — mengelola logika bisnis Blog.
 * Menggunakan arsitektur MVC-lite: controller menghubungkan StorageService (model)
 * dengan view (UI helpers).
 *
 * View bersifat opsional/injectable untuk kemudahan pengujian.
 */
export class BlogController {
  /**
   * @param {import('./storageService.js').StorageService} storageService
   * @param {object|null} [view] - Objek UI helpers (opsional, untuk testability)
   */
  constructor(storageService, view = null) {
    this.storageService = storageService;
    this.view = view;
  }

  /**
   * Mengambil semua postingan dari storage, mengurutkan descending berdasarkan createdAt,
   * lalu me-render ke view.
   *
   * Requirements: 6.4, 8.3
   *
   * @returns {object[]} Array postingan yang sudah diurutkan
   */
  loadPosts() {
    const posts = this.storageService.getPosts();

    // Urutkan descending berdasarkan createdAt (terbaru di atas)
    const sorted = [...posts].sort((a, b) => {
      if (a.createdAt > b.createdAt) return -1;
      if (a.createdAt < b.createdAt) return 1;
      return 0;
    });

    if (this.view) {
      this.view.renderPostList(sorted);
    }

    return sorted;
  }

  /**
   * Memvalidasi formData, menyimpan postingan baru, lalu me-render ulang.
   * Mengembalikan { success: true, post } jika berhasil,
   * atau { success: false, errors } jika validasi gagal.
   *
   * Requirements: 6.2, 6.3
   *
   * @param {{ title: string, content: string }} formData
   * @returns {{ success: boolean, post?: object, errors?: string[] }}
   */
  addPost(formData) {
    const validation = Validator.validatePost(formData);
    if (!validation.valid) {
      if (this.view && this.view.showValidationError) {
        this.view.showValidationError(validation.errors);
      }
      return { success: false, errors: validation.errors };
    }

    const post = this.storageService.savePost(formData);
    this.loadPosts();
    return { success: true, post };
  }

  /**
   * Memvalidasi formData, memperbarui postingan yang ada (updatedAt diperbarui otomatis
   * oleh StorageService), lalu me-render ulang.
   * Mengembalikan { success: true, post } jika berhasil,
   * atau { success: false, errors } jika validasi gagal atau postingan tidak ditemukan.
   *
   * Requirements: 7.1, 7.2
   *
   * @param {string} id
   * @param {{ title: string, content: string }} formData
   * @returns {{ success: boolean, post?: object, errors?: string[] }}
   */
  editPost(id, formData) {
    const validation = Validator.validatePost(formData);
    if (!validation.valid) {
      if (this.view && this.view.showValidationError) {
        this.view.showValidationError(validation.errors);
      }
      return { success: false, errors: validation.errors };
    }

    const post = this.storageService.updatePost(id, formData);
    if (!post) {
      const errors = ['Postingan tidak ditemukan.'];
      if (this.view && this.view.showValidationError) {
        this.view.showValidationError(errors);
      }
      return { success: false, errors };
    }

    this.loadPosts();
    return { success: true, post };
  }

  /**
   * Menampilkan dialog konfirmasi, lalu menghapus postingan jika dikonfirmasi.
   * Me-render ulang setelah penghapusan.
   *
   * Requirements: 7.3, 7.4, 7.5
   *
   * @param {string} id
   * @returns {Promise<boolean>} true jika postingan berhasil dihapus, false jika dibatalkan.
   */
  async deletePost(id) {
    if (this.view && this.view.showConfirmDialog) {
      const confirmed = await this.view.showConfirmDialog(
        'Apakah Anda yakin ingin menghapus postingan ini?'
      );
      if (!confirmed) {
        return false;
      }
    }

    const deleted = this.storageService.deletePost(id);
    if (deleted) {
      this.loadPosts();
    }
    return deleted;
  }

  /**
   * Mengambil postingan berdasarkan id dari storage.
   *
   * Requirements: 6.5
   *
   * @param {string} id
   * @returns {object|null} Post jika ditemukan, null jika tidak.
   */
  getPostById(id) {
    const posts = this.storageService.getPosts();
    return posts.find((p) => p.id === id) ?? null;
  }
}
