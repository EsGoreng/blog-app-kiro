/**
 * Router — hash-based client-side router untuk aplikasi Book Tracker & Blog.
 * Mendukung rute statis (e.g., '#/books') dan rute berparameter (e.g., '#/blog/:id').
 *
 * Requirements: 9.1, 9.2, 9.3
 */

import { UI } from './ui.js';

export class Router {
  /**
   * @param {Object} routes - Peta rute ke handler function.
   *   Contoh: { '#/books': handler, '#/blog': handler, '#/blog/:id': handler }
   */
  constructor(routes) {
    this.routes = routes || {};
  }

  /**
   * Navigasi programatik ke hash yang diberikan.
   * Mengubah `window.location.hash`, yang akan memicu event `hashchange`.
   *
   * @param {string} hash - Hash tujuan, misal '#/books'
   */
  navigate(hash) {
    window.location.hash = hash;
  }

  /**
   * Inisialisasi router:
   * - Pasang listener `hashchange` pada window
   * - Render halaman awal berdasarkan hash saat ini
   */
  init() {
    window.addEventListener('hashchange', () => {
      this._handleRoute(window.location.hash);
    });

    // Render halaman awal
    this._handleRoute(window.location.hash);
  }

  /**
   * Tangani routing berdasarkan hash yang diberikan.
   * - Normalisasi hash (trim, default ke '#/books' jika kosong/tidak dikenali)
   * - Cek exact match terlebih dahulu
   * - Kemudian cek rute berparameter (e.g., '#/blog/:id')
   * - Panggil handler yang cocok dengan params yang diekstrak
   * - Panggil `UI.highlightNavLink(hash)` setelah routing
   *
   * @param {string} hash - Hash URL saat ini
   */
  _handleRoute(hash) {
    const normalizedHash = (hash || '').trim();

    // Cek exact match terlebih dahulu
    if (normalizedHash && this.routes[normalizedHash]) {
      this.routes[normalizedHash]({});
      UI.highlightNavLink(normalizedHash);
      return;
    }

    // Cek rute berparameter (e.g., '#/blog/:id')
    for (const routePattern of Object.keys(this.routes)) {
      const params = this._matchRoute(routePattern, normalizedHash);
      if (params !== null) {
        this.routes[routePattern](params);
        UI.highlightNavLink(normalizedHash);
        return;
      }
    }

    // Default ke '#/books' jika hash kosong atau tidak dikenali
    if (this.routes['#/books']) {
      this.routes['#/books']({});
    }
    UI.highlightNavLink('#/books');
  }

  /**
   * Cocokkan hash dengan pola rute berparameter.
   * Mengembalikan objek params jika cocok, atau null jika tidak cocok.
   *
   * Contoh: matchRoute('#/blog/:id', '#/blog/abc123') → { id: 'abc123' }
   *
   * @param {string} pattern - Pola rute, misal '#/blog/:id'
   * @param {string} hash - Hash aktual, misal '#/blog/abc123'
   * @returns {Object|null} Params yang diekstrak, atau null jika tidak cocok
   */
  _matchRoute(pattern, hash) {
    // Hanya proses pola yang mengandung parameter (:param)
    if (!pattern.includes(':')) {
      return null;
    }

    const patternParts = pattern.split('/');
    const hashParts = hash.split('/');

    // Jumlah segmen harus sama
    if (patternParts.length !== hashParts.length) {
      return null;
    }

    const params = {};

    for (let i = 0; i < patternParts.length; i++) {
      const patternSegment = patternParts[i];
      const hashSegment = hashParts[i];

      if (patternSegment.startsWith(':')) {
        // Segmen parameter — ekstrak nilai
        const paramName = patternSegment.slice(1);
        params[paramName] = hashSegment;
      } else if (patternSegment !== hashSegment) {
        // Segmen statis tidak cocok
        return null;
      }
    }

    return params;
  }
}
