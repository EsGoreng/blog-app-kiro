/**
 * Validator — modul pure function untuk validasi input Book Tracker & Blog.
 * Tidak bergantung pada DOM atau storage; dapat diuji secara independen.
 */

const VALID_STATUSES = ['ingin-dibaca', 'sedang-dibaca', 'sudah-dibaca'];
const MAX_NOTES_LENGTH = 500;

export const Validator = {
  /**
   * Mengembalikan true jika string bukan kosong dan bukan whitespace-only.
   * @param {string} s
   * @returns {boolean}
   */
  isNonEmpty(s) {
    return typeof s === 'string' && s.trim().length > 0;
  },

  /**
   * Mengembalikan true jika s adalah salah satu dari tiga nilai status yang valid.
   * @param {string} s
   * @returns {boolean}
   */
  isValidStatus(s) {
    return VALID_STATUSES.includes(s);
  },

  /**
   * Mengembalikan true jika n adalah integer antara 1 dan 5 inklusif.
   * @param {number} n
   * @returns {boolean}
   */
  isValidRating(n) {
    return typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 5;
  },

  /**
   * Memvalidasi data buku. Mengembalikan { valid, errors }.
   * Field wajib: title, author, status.
   * Field opsional: rating (integer 1–5), notes (maks 500 karakter).
   * @param {{ title?: any, author?: any, status?: any, rating?: any, notes?: any }} data
   * @returns {{ valid: boolean, errors: string[] }}
   */
  validateBook(data) {
    const errors = [];

    if (!this.isNonEmpty(data.title)) {
      errors.push('Judul buku tidak boleh kosong.');
    }

    if (!this.isNonEmpty(data.author)) {
      errors.push('Nama penulis tidak boleh kosong.');
    }

    if (!this.isValidStatus(data.status)) {
      errors.push('Status buku tidak valid.');
    }

    if (data.rating !== undefined && data.rating !== null && data.rating !== '') {
      if (!this.isValidRating(Number(data.rating))) {
        errors.push('Rating harus berupa angka antara 1 dan 5.');
      }
    }

    if (data.notes !== undefined && data.notes !== null && data.notes !== '') {
      if (typeof data.notes === 'string' && data.notes.length > MAX_NOTES_LENGTH) {
        errors.push('Catatan tidak boleh melebihi 500 karakter.');
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  },

  /**
   * Memvalidasi data postingan blog. Mengembalikan { valid, errors }.
   * Field wajib: title, content.
   * @param {{ title?: any, content?: any }} data
   * @returns {{ valid: boolean, errors: string[] }}
   */
  validatePost(data) {
    const errors = [];

    if (!this.isNonEmpty(data.title)) {
      errors.push('Judul postingan tidak boleh kosong.');
    }

    if (!this.isNonEmpty(data.content)) {
      errors.push('Konten postingan tidak boleh kosong.');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  },
};
