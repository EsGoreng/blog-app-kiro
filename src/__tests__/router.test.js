/**
 * Unit tests untuk Router (src/router.js)
 * Requirements: 9.1, 9.2, 9.3
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Router } from '../router.js';
import { UI } from '../ui.js';

// Mock UI.highlightNavLink agar tidak bergantung pada DOM navigasi
vi.mock('../ui.js', () => ({
  UI: {
    highlightNavLink: vi.fn(),
  },
}));

describe('Router', () => {
  let booksHandler;
  let blogHandler;
  let blogDetailHandler;
  let routes;
  let router;

  beforeEach(() => {
    // Reset semua mock sebelum setiap test
    vi.clearAllMocks();

    // Buat handler mock
    booksHandler = vi.fn();
    blogHandler = vi.fn();
    blogDetailHandler = vi.fn();

    routes = {
      '#/books': booksHandler,
      '#/blog': blogHandler,
      '#/blog/:id': blogDetailHandler,
    };

    router = new Router(routes);

    // Reset hash ke kosong
    window.location.hash = '';
  });

  afterEach(() => {
    // Bersihkan event listener dengan membuat router baru (tidak ada cara langsung)
    // Pastikan hash dikosongkan
    window.location.hash = '';
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Navigasi ke hash yang valid memanggil handler yang benar
  // Requirements: 9.1
  // ─────────────────────────────────────────────────────────────────────────
  describe('navigasi ke hash yang valid', () => {
    it('memanggil handler #/books saat hash adalah #/books', () => {
      router._handleRoute('#/books');

      expect(booksHandler).toHaveBeenCalledOnce();
      expect(booksHandler).toHaveBeenCalledWith({});
    });

    it('memanggil handler #/blog saat hash adalah #/blog', () => {
      router._handleRoute('#/blog');

      expect(blogHandler).toHaveBeenCalledOnce();
      expect(blogHandler).toHaveBeenCalledWith({});
    });

    it('tidak memanggil handler lain saat hash #/books cocok', () => {
      router._handleRoute('#/books');

      expect(blogHandler).not.toHaveBeenCalled();
      expect(blogDetailHandler).not.toHaveBeenCalled();
    });

    it('tidak memanggil handler lain saat hash #/blog cocok', () => {
      router._handleRoute('#/blog');

      expect(booksHandler).not.toHaveBeenCalled();
      expect(blogDetailHandler).not.toHaveBeenCalled();
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Rute berparameter mengekstrak params dengan benar
  // Requirements: 9.1
  // ─────────────────────────────────────────────────────────────────────────
  describe('rute berparameter', () => {
    it('memanggil handler #/blog/:id dengan params yang benar', () => {
      router._handleRoute('#/blog/abc123');

      expect(blogDetailHandler).toHaveBeenCalledOnce();
      expect(blogDetailHandler).toHaveBeenCalledWith({ id: 'abc123' });
    });

    it('mengekstrak id numerik dari rute berparameter', () => {
      router._handleRoute('#/blog/42');

      expect(blogDetailHandler).toHaveBeenCalledWith({ id: '42' });
    });

    it('mengekstrak id UUID dari rute berparameter', () => {
      const uuid = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
      router._handleRoute(`#/blog/${uuid}`);

      expect(blogDetailHandler).toHaveBeenCalledWith({ id: uuid });
    });

    it('tidak memanggil handler statis #/blog saat hash adalah #/blog/123', () => {
      router._handleRoute('#/blog/123');

      expect(blogHandler).not.toHaveBeenCalled();
      expect(blogDetailHandler).toHaveBeenCalledOnce();
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Default ke #/books saat hash kosong atau tidak dikenali
  // Requirements: 9.3
  // ─────────────────────────────────────────────────────────────────────────
  describe('default ke #/books', () => {
    it('memanggil handler #/books saat hash kosong (string kosong)', () => {
      router._handleRoute('');

      expect(booksHandler).toHaveBeenCalledOnce();
      expect(booksHandler).toHaveBeenCalledWith({});
    });

    it('memanggil handler #/books saat hash null', () => {
      router._handleRoute(null);

      expect(booksHandler).toHaveBeenCalledOnce();
    });

    it('memanggil handler #/books saat hash undefined', () => {
      router._handleRoute(undefined);

      expect(booksHandler).toHaveBeenCalledOnce();
    });

    it('memanggil handler #/books saat hash tidak dikenali', () => {
      router._handleRoute('#/halaman-tidak-ada');

      expect(booksHandler).toHaveBeenCalledOnce();
      expect(blogHandler).not.toHaveBeenCalled();
      expect(blogDetailHandler).not.toHaveBeenCalled();
    });

    it('memanggil handler #/books saat hash adalah #/', () => {
      router._handleRoute('#/');

      expect(booksHandler).toHaveBeenCalledOnce();
    });

    it('menyorot #/books saat default ke halaman buku', () => {
      router._handleRoute('');

      expect(UI.highlightNavLink).toHaveBeenCalledWith('#/books');
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  // UI.highlightNavLink dipanggil saat navigasi
  // Requirements: 9.2
  // ─────────────────────────────────────────────────────────────────────────
  describe('UI.highlightNavLink dipanggil saat navigasi', () => {
    it('memanggil highlightNavLink dengan hash yang benar saat navigasi ke #/books', () => {
      router._handleRoute('#/books');

      expect(UI.highlightNavLink).toHaveBeenCalledOnce();
      expect(UI.highlightNavLink).toHaveBeenCalledWith('#/books');
    });

    it('memanggil highlightNavLink dengan hash yang benar saat navigasi ke #/blog', () => {
      router._handleRoute('#/blog');

      expect(UI.highlightNavLink).toHaveBeenCalledOnce();
      expect(UI.highlightNavLink).toHaveBeenCalledWith('#/blog');
    });

    it('memanggil highlightNavLink dengan hash aktual saat navigasi ke rute berparameter', () => {
      router._handleRoute('#/blog/post-1');

      expect(UI.highlightNavLink).toHaveBeenCalledOnce();
      expect(UI.highlightNavLink).toHaveBeenCalledWith('#/blog/post-1');
    });

    it('selalu memanggil highlightNavLink tepat satu kali per navigasi', () => {
      router._handleRoute('#/books');
      expect(UI.highlightNavLink).toHaveBeenCalledTimes(1);

      vi.clearAllMocks();

      router._handleRoute('#/blog');
      expect(UI.highlightNavLink).toHaveBeenCalledTimes(1);
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Event hashchange memicu routing
  // Requirements: 9.1, 9.2
  // ─────────────────────────────────────────────────────────────────────────
  describe('event hashchange memicu routing', () => {
    it('memanggil handler yang benar saat hashchange ke #/books', () => {
      router.init();
      vi.clearAllMocks(); // Bersihkan panggilan dari init()

      window.location.hash = '#/books';
      window.dispatchEvent(new HashChangeEvent('hashchange'));

      expect(booksHandler).toHaveBeenCalledOnce();
    });

    it('memanggil handler yang benar saat hashchange ke #/blog', () => {
      router.init();
      vi.clearAllMocks();

      window.location.hash = '#/blog';
      window.dispatchEvent(new HashChangeEvent('hashchange'));

      expect(blogHandler).toHaveBeenCalledOnce();
    });

    it('memanggil highlightNavLink saat hashchange terjadi', () => {
      router.init();
      vi.clearAllMocks();

      window.location.hash = '#/blog';
      window.dispatchEvent(new HashChangeEvent('hashchange'));

      expect(UI.highlightNavLink).toHaveBeenCalledWith('#/blog');
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Metode navigate
  // Requirements: 9.1
  // ─────────────────────────────────────────────────────────────────────────
  describe('navigate()', () => {
    it('mengubah window.location.hash ke hash yang diberikan', () => {
      router.navigate('#/blog');

      expect(window.location.hash).toBe('#/blog');
    });

    it('mengubah window.location.hash ke #/books', () => {
      router.navigate('#/books');

      expect(window.location.hash).toBe('#/books');
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  // init() merender halaman awal
  // Requirements: 9.3
  // ─────────────────────────────────────────────────────────────────────────
  describe('init() merender halaman awal', () => {
    it('memanggil handler #/books saat init dengan hash kosong', () => {
      window.location.hash = '';
      router.init();

      expect(booksHandler).toHaveBeenCalledOnce();
    });

    it('memanggil handler yang sesuai saat init dengan hash yang sudah ada', () => {
      window.location.hash = '#/blog';
      router.init();

      expect(blogHandler).toHaveBeenCalledOnce();
    });

    it('memanggil highlightNavLink saat init', () => {
      window.location.hash = '';
      router.init();

      expect(UI.highlightNavLink).toHaveBeenCalled();
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  // _matchRoute — pencocokan pola rute
  // ─────────────────────────────────────────────────────────────────────────
  describe('_matchRoute()', () => {
    it('mengembalikan params yang benar untuk rute berparameter yang cocok', () => {
      const params = router._matchRoute('#/blog/:id', '#/blog/abc');

      expect(params).toEqual({ id: 'abc' });
    });

    it('mengembalikan null untuk rute statis (tanpa parameter)', () => {
      const params = router._matchRoute('#/books', '#/books');

      expect(params).toBeNull();
    });

    it('mengembalikan null jika jumlah segmen berbeda', () => {
      const params = router._matchRoute('#/blog/:id', '#/blog/abc/extra');

      expect(params).toBeNull();
    });

    it('mengembalikan null jika segmen statis tidak cocok', () => {
      const params = router._matchRoute('#/blog/:id', '#/post/abc');

      expect(params).toBeNull();
    });

    it('mengembalikan null jika hash tidak cocok sama sekali', () => {
      const params = router._matchRoute('#/blog/:id', '#/books');

      expect(params).toBeNull();
    });
  });
});
