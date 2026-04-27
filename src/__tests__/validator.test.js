import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { Validator } from '../validator.js';

// ─────────────────────────────────────────────────────────────────────────────
// Task 3.2 — Property 2: Validasi input kosong/whitespace ditolak
// Validates: Requirements 1.3, 6.3
// ─────────────────────────────────────────────────────────────────────────────
describe('Validator.isNonEmpty — Property 2', () => {
  it('menolak string kosong', () => {
    expect(Validator.isNonEmpty('')).toBe(false);
  });

  it('menolak semua string yang hanya berisi whitespace', () => {
    // Feature: book-tracker-blog, Property 2: Validasi input kosong/whitespace ditolak
    fc.assert(
      fc.property(
        fc.stringMatching(/^\s+$/),
        (whitespaceStr) => {
          expect(Validator.isNonEmpty(whitespaceStr)).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('menerima semua string yang mengandung setidaknya satu karakter non-whitespace', () => {
    // Feature: book-tracker-blog, Property 2: Validasi input kosong/whitespace ditolak
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
        (nonEmptyStr) => {
          expect(Validator.isNonEmpty(nonEmptyStr)).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Task 3.3 — Property 3: Validasi status buku
// Validates: Requirements 1.5
// ─────────────────────────────────────────────────────────────────────────────
describe('Validator.isValidStatus — Property 3', () => {
  it('menerima ketiga nilai status yang valid', () => {
    // Feature: book-tracker-blog, Property 3: Validasi status buku
    const validStatuses = ['ingin-dibaca', 'sedang-dibaca', 'sudah-dibaca'];
    for (const status of validStatuses) {
      expect(Validator.isValidStatus(status)).toBe(true);
    }
  });

  it('menolak semua string yang bukan salah satu dari tiga nilai status valid', () => {
    // Feature: book-tracker-blog, Property 3: Validasi status buku
    const validSet = new Set(['ingin-dibaca', 'sedang-dibaca', 'sudah-dibaca']);
    fc.assert(
      fc.property(
        fc.string().filter((s) => !validSet.has(s)),
        (invalidStatus) => {
          expect(Validator.isValidStatus(invalidStatus)).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Task 3.4 — Property 9: Validasi rating — hanya integer 1–5 yang diterima
// Validates: Requirements 4.3, 4.4
// ─────────────────────────────────────────────────────────────────────────────
describe('Validator.isValidRating — Property 9', () => {
  it('menerima setiap integer dari 1 hingga 5 inklusif', () => {
    // Feature: book-tracker-blog, Property 9: Validasi rating — hanya integer 1–5 yang diterima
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

  it('menolak integer di luar rentang 1–5 (termasuk 0 dan 6)', () => {
    // Feature: book-tracker-blog, Property 9: Validasi rating — hanya integer 1–5 yang diterima
    fc.assert(
      fc.property(
        fc.oneof(
          fc.integer({ max: 0 }),
          fc.integer({ min: 6 })
        ),
        (outOfRangeInt) => {
          expect(Validator.isValidRating(outOfRangeInt)).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('menolak bilangan desimal (non-integer)', () => {
    // Feature: book-tracker-blog, Property 9: Validasi rating — hanya integer 1–5 yang diterima
    fc.assert(
      fc.property(
        fc.float({ min: 1, max: 5, noNaN: true }).filter((n) => !Number.isInteger(n)),
        (decimal) => {
          expect(Validator.isValidRating(decimal)).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('menolak NaN', () => {
    expect(Validator.isValidRating(NaN)).toBe(false);
  });

  it('menolak nilai negatif', () => {
    expect(Validator.isValidRating(-1)).toBe(false);
    expect(Validator.isValidRating(-100)).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Task 3.5 — Property 10: Validasi catatan — string lebih dari 500 karakter ditolak
// Validates: Requirements 4.5
// ─────────────────────────────────────────────────────────────────────────────
describe('Validator.validateBook — Property 10 (validasi catatan)', () => {
  const baseValidBook = {
    title: 'Judul Buku',
    author: 'Penulis',
    status: 'ingin-dibaca',
  };

  it('menolak catatan yang lebih dari 500 karakter', () => {
    // Feature: book-tracker-blog, Property 10: Validasi catatan — string lebih dari 500 karakter ditolak
    fc.assert(
      fc.property(
        fc.string({ minLength: 501 }),
        (longNotes) => {
          const result = Validator.validateBook({ ...baseValidBook, notes: longNotes });
          expect(result.valid).toBe(false);
          expect(result.errors).toContain('Catatan tidak boleh melebihi 500 karakter.');
        }
      ),
      { numRuns: 100 }
    );
  });

  it('menerima catatan dengan panjang 0–500 karakter', () => {
    // Feature: book-tracker-blog, Property 10: Validasi catatan — string lebih dari 500 karakter ditolak
    fc.assert(
      fc.property(
        fc.string({ maxLength: 500 }),
        (validNotes) => {
          const result = Validator.validateBook({ ...baseValidBook, notes: validNotes });
          expect(result.errors).not.toContain('Catatan tidak boleh melebihi 500 karakter.');
        }
      ),
      { numRuns: 100 }
    );
  });

  it('menerima catatan tepat 500 karakter (batas atas)', () => {
    const notes500 = 'a'.repeat(500);
    const result = Validator.validateBook({ ...baseValidBook, notes: notes500 });
    expect(result.errors).not.toContain('Catatan tidak boleh melebihi 500 karakter.');
  });

  it('menolak catatan tepat 501 karakter', () => {
    const notes501 = 'a'.repeat(501);
    const result = Validator.validateBook({ ...baseValidBook, notes: notes501 });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Catatan tidak boleh melebihi 500 karakter.');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Task 3.6 — Unit tests untuk validateBook dan validatePost
// Validates: Requirements 1.3, 4.3, 4.4, 4.5, 6.3
// ─────────────────────────────────────────────────────────────────────────────
describe('Validator.validateBook — unit tests', () => {
  it('mengembalikan valid: true untuk data buku yang lengkap dan valid', () => {
    const result = Validator.validateBook({
      title: 'Laskar Pelangi',
      author: 'Andrea Hirata',
      status: 'sudah-dibaca',
      rating: 5,
      notes: 'Buku yang sangat menginspirasi.',
    });
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('mengembalikan valid: true tanpa field opsional (rating dan notes)', () => {
    const result = Validator.validateBook({
      title: 'Bumi Manusia',
      author: 'Pramoedya Ananta Toer',
      status: 'ingin-dibaca',
    });
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  // Field wajib kosong
  it('menolak jika judul kosong', () => {
    const result = Validator.validateBook({
      title: '',
      author: 'Penulis',
      status: 'ingin-dibaca',
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Judul buku tidak boleh kosong.');
  });

  it('menolak jika judul hanya whitespace', () => {
    const result = Validator.validateBook({
      title: '   ',
      author: 'Penulis',
      status: 'ingin-dibaca',
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Judul buku tidak boleh kosong.');
  });

  it('menolak jika penulis kosong', () => {
    const result = Validator.validateBook({
      title: 'Judul',
      author: '',
      status: 'ingin-dibaca',
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Nama penulis tidak boleh kosong.');
  });

  it('menolak jika penulis hanya whitespace', () => {
    const result = Validator.validateBook({
      title: 'Judul',
      author: '\t\n',
      status: 'ingin-dibaca',
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Nama penulis tidak boleh kosong.');
  });

  it('menolak jika status tidak valid', () => {
    const result = Validator.validateBook({
      title: 'Judul',
      author: 'Penulis',
      status: 'belum-dibaca',
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Status buku tidak valid.');
  });

  it('menolak jika semua field wajib kosong sekaligus', () => {
    const result = Validator.validateBook({
      title: '',
      author: '',
      status: '',
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Judul buku tidak boleh kosong.');
    expect(result.errors).toContain('Nama penulis tidak boleh kosong.');
    expect(result.errors).toContain('Status buku tidak valid.');
  });

  // Rating di luar rentang
  it('menolak rating 0', () => {
    const result = Validator.validateBook({
      title: 'Judul',
      author: 'Penulis',
      status: 'ingin-dibaca',
      rating: 0,
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Rating harus berupa angka antara 1 dan 5.');
  });

  it('menolak rating 6', () => {
    const result = Validator.validateBook({
      title: 'Judul',
      author: 'Penulis',
      status: 'ingin-dibaca',
      rating: 6,
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Rating harus berupa angka antara 1 dan 5.');
  });

  it('menolak rating negatif', () => {
    const result = Validator.validateBook({
      title: 'Judul',
      author: 'Penulis',
      status: 'ingin-dibaca',
      rating: -3,
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Rating harus berupa angka antara 1 dan 5.');
  });

  it('menolak rating desimal', () => {
    const result = Validator.validateBook({
      title: 'Judul',
      author: 'Penulis',
      status: 'ingin-dibaca',
      rating: 3.5,
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Rating harus berupa angka antara 1 dan 5.');
  });

  // Catatan terlalu panjang
  it('menolak catatan lebih dari 500 karakter', () => {
    const result = Validator.validateBook({
      title: 'Judul',
      author: 'Penulis',
      status: 'ingin-dibaca',
      notes: 'x'.repeat(501),
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Catatan tidak boleh melebihi 500 karakter.');
  });

  it('menerima catatan tepat 500 karakter', () => {
    const result = Validator.validateBook({
      title: 'Judul',
      author: 'Penulis',
      status: 'ingin-dibaca',
      notes: 'x'.repeat(500),
    });
    expect(result.valid).toBe(true);
    expect(result.errors).not.toContain('Catatan tidak boleh melebihi 500 karakter.');
  });

  it('mengumpulkan beberapa error sekaligus (rating + catatan tidak valid)', () => {
    const result = Validator.validateBook({
      title: 'Judul',
      author: 'Penulis',
      status: 'ingin-dibaca',
      rating: 10,
      notes: 'y'.repeat(600),
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Rating harus berupa angka antara 1 dan 5.');
    expect(result.errors).toContain('Catatan tidak boleh melebihi 500 karakter.');
  });
});

describe('Validator.validatePost — unit tests', () => {
  it('mengembalikan valid: true untuk data postingan yang valid', () => {
    const result = Validator.validatePost({
      title: 'Ulasan Buku',
      content: 'Ini adalah konten postingan yang valid.',
    });
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('menolak jika judul postingan kosong', () => {
    const result = Validator.validatePost({
      title: '',
      content: 'Konten valid.',
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Judul postingan tidak boleh kosong.');
  });

  it('menolak jika judul postingan hanya whitespace', () => {
    const result = Validator.validatePost({
      title: '   ',
      content: 'Konten valid.',
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Judul postingan tidak boleh kosong.');
  });

  it('menolak jika konten postingan kosong', () => {
    const result = Validator.validatePost({
      title: 'Judul valid',
      content: '',
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Konten postingan tidak boleh kosong.');
  });

  it('menolak jika konten postingan hanya whitespace', () => {
    const result = Validator.validatePost({
      title: 'Judul valid',
      content: '\n\t  ',
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Konten postingan tidak boleh kosong.');
  });

  it('menolak jika judul dan konten keduanya kosong', () => {
    const result = Validator.validatePost({
      title: '',
      content: '',
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Judul postingan tidak boleh kosong.');
    expect(result.errors).toContain('Konten postingan tidak boleh kosong.');
  });
});
