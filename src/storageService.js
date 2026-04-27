import { generateId } from './utils.js';

const BOOKS_KEY = 'book_tracker_books';
const POSTS_KEY = 'book_tracker_posts';

export class StorageService {
  /**
   * Checks whether localStorage is available in the current browser environment.
   * @returns {boolean}
   */
  isAvailable() {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * Reads and parses a JSON array from localStorage.
   * Falls back to an empty array if the key is missing or the data is corrupt.
   * @param {string} key
   * @returns {Array}
   */
  _read(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error(`[StorageService] Gagal membaca key "${key}":`, e);
      return []; // Fallback ke array kosong jika data korup
    }
  }

  /**
   * Serialises data as JSON and writes it to localStorage.
   * Throws a user-friendly error when the storage quota is exceeded.
   * @param {string} key
   * @param {Array} data
   */
  _write(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      if (e.name === 'QuotaExceededError') {
        throw new Error('Penyimpanan browser penuh. Hapus beberapa data untuk melanjutkan.');
      }
      throw e;
    }
  }

  // ─── Books ────────────────────────────────────────────────────────────────

  /**
   * Returns all stored books.
   * @returns {Book[]}
   */
  getBooks() {
    return this._read(BOOKS_KEY);
  }

  /**
   * Persists a new book, auto-generating id, createdAt, and updatedAt.
   * @param {{ title: string, author: string, status: string, rating?: number, notes?: string }} book
   * @returns {Book}
   */
  saveBook(book) {
    const books = this.getBooks();
    const now = new Date().toISOString();
    const newBook = {
      ...book,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    books.push(newBook);
    this._write(BOOKS_KEY, books);
    return newBook;
  }

  /**
   * Merges updates into an existing book and refreshes updatedAt.
   * createdAt is never changed.
   * @param {string} id
   * @param {Partial<Book>} updates
   * @returns {Book|null} Updated book, or null if not found.
   */
  updateBook(id, updates) {
    const books = this.getBooks();
    const index = books.findIndex((b) => b.id === id);
    if (index === -1) return null;

    const existing = books[index];
    const updatedBook = {
      ...existing,
      ...updates,
      id: existing.id,           // id is immutable
      createdAt: existing.createdAt, // createdAt is immutable
      updatedAt: new Date().toISOString(),
    };
    books[index] = updatedBook;
    this._write(BOOKS_KEY, books);
    return updatedBook;
  }

  /**
   * Removes a book by id.
   * @param {string} id
   * @returns {boolean} true if the book was found and deleted, false otherwise.
   */
  deleteBook(id) {
    const books = this.getBooks();
    const filtered = books.filter((b) => b.id !== id);
    if (filtered.length === books.length) return false;
    this._write(BOOKS_KEY, filtered);
    return true;
  }

  // ─── Posts ────────────────────────────────────────────────────────────────

  /**
   * Returns all stored posts.
   * @returns {Post[]}
   */
  getPosts() {
    return this._read(POSTS_KEY);
  }

  /**
   * Persists a new post, auto-generating id, createdAt, and updatedAt.
   * @param {{ title: string, content: string }} post
   * @returns {Post}
   */
  savePost(post) {
    const posts = this.getPosts();
    const now = new Date().toISOString();
    const newPost = {
      ...post,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    posts.push(newPost);
    this._write(POSTS_KEY, posts);
    return newPost;
  }

  /**
   * Merges updates into an existing post and refreshes updatedAt.
   * createdAt is never changed.
   * @param {string} id
   * @param {Partial<Post>} updates
   * @returns {Post|null} Updated post, or null if not found.
   */
  updatePost(id, updates) {
    const posts = this.getPosts();
    const index = posts.findIndex((p) => p.id === id);
    if (index === -1) return null;

    const existing = posts[index];
    const updatedPost = {
      ...existing,
      ...updates,
      id: existing.id,               // id is immutable
      createdAt: existing.createdAt, // createdAt is immutable
      updatedAt: new Date().toISOString(),
    };
    posts[index] = updatedPost;
    this._write(POSTS_KEY, posts);
    return updatedPost;
  }

  /**
   * Removes a post by id.
   * @param {string} id
   * @returns {boolean} true if the post was found and deleted, false otherwise.
   */
  deletePost(id) {
    const posts = this.getPosts();
    const filtered = posts.filter((p) => p.id !== id);
    if (filtered.length === posts.length) return false;
    this._write(POSTS_KEY, filtered);
    return true;
  }
}
