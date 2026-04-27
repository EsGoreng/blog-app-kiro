/**
 * UI — objek helper untuk manipulasi DOM aplikasi Book Tracker & Blog.
 * Semua fungsi menggunakan vanilla DOM manipulation tanpa framework.
 *
 * Requirements: 1.1, 1.3, 1.4, 2.1, 2.3, 3.1, 3.3, 3.5, 4.1, 4.2, 4.6,
 *               5.1, 5.2, 6.1, 6.3, 6.4, 6.5, 7.1, 7.3, 8.4, 9.1, 9.2
 */

/**
 * Format tanggal ISO 8601 ke format lokal yang mudah dibaca.
 * @param {string} isoString - Tanggal dalam format ISO 8601
 * @returns {string} Tanggal yang diformat
 */
function formatDate(isoString) {
  if (!isoString) return '-';
  try {
    const date = new Date(isoString);
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}

/**
 * Mendapatkan label status buku yang mudah dibaca.
 * @param {string} status - Nilai status buku
 * @returns {string} Label status
 */
function getStatusLabel(status) {
  const labels = {
    'ingin-dibaca': 'Ingin Dibaca',
    'sedang-dibaca': 'Sedang Dibaca',
    'sudah-dibaca': 'Sudah Dibaca',
  };
  return labels[status] || status;
}

export const UI = {
  /**
   * Render daftar buku ke dalam container.
   * Menampilkan kartu buku dengan judul, penulis, status badge, tombol edit dan hapus.
   * Menampilkan pesan "Tidak ada buku yang ditemukan" jika daftar kosong.
   *
   * Requirements: 1.1, 1.4, 3.5
   *
   * @param {object[]} books - Array buku yang akan di-render
   * @param {HTMLElement} container - Elemen DOM target
   */
  renderBookList(books, container) {
    if (!container) return;
    container.innerHTML = '';

    if (!books || books.length === 0) {
      const emptyMsg = document.createElement('p');
      emptyMsg.className = 'empty-message';
      emptyMsg.textContent = 'Tidak ada buku yang ditemukan';
      container.appendChild(emptyMsg);
      return;
    }

    const list = document.createElement('ul');
    list.className = 'book-list';

    for (const book of books) {
      const item = document.createElement('li');
      item.className = 'book-item';
      item.dataset.id = book.id;

      const info = document.createElement('div');
      info.className = 'book-info';

      const title = document.createElement('h3');
      title.className = 'book-title';
      title.textContent = book.title;

      const author = document.createElement('p');
      author.className = 'book-author';
      author.textContent = book.author;

      const statusBadge = document.createElement('span');
      statusBadge.className = `book-status status-${book.status}`;
      statusBadge.textContent = getStatusLabel(book.status);

      info.appendChild(title);
      info.appendChild(author);
      info.appendChild(statusBadge);

      if (book.rating) {
        const rating = document.createElement('p');
        rating.className = 'book-rating';
        rating.textContent = `Rating: ${book.rating}/5`;
        info.appendChild(rating);
      }

      const actions = document.createElement('div');
      actions.className = 'book-actions';

      const editBtn = document.createElement('button');
      editBtn.className = 'btn btn-edit';
      editBtn.dataset.action = 'edit';
      editBtn.dataset.id = book.id;
      editBtn.textContent = 'Edit';

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn btn-delete';
      deleteBtn.dataset.action = 'delete';
      deleteBtn.dataset.id = book.id;
      deleteBtn.textContent = 'Hapus';

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);

      item.appendChild(info);
      item.appendChild(actions);
      list.appendChild(item);
    }

    container.appendChild(list);
  },

  /**
   * Render form tambah/edit buku ke dalam container.
   * Jika book null, render form kosong (tambah baru).
   * Jika book diberikan, pre-fill field dengan data buku tersebut.
   *
   * Requirements: 1.1, 2.1, 4.1, 4.2
   *
   * @param {object|null} book - Data buku untuk pre-fill, atau null untuk form kosong
   * @param {HTMLElement} container - Elemen DOM target
   */
  renderBookForm(book, container) {
    if (!container) return;
    container.innerHTML = '';

    const form = document.createElement('form');
    form.className = 'book-form';
    form.id = 'book-form';
    if (book) {
      form.dataset.id = book.id;
    }

    // Field: Judul
    const titleGroup = document.createElement('div');
    titleGroup.className = 'form-group';

    const titleLabel = document.createElement('label');
    titleLabel.htmlFor = 'book-title';
    titleLabel.textContent = 'Judul Buku *';

    const titleInput = document.createElement('input');
    titleInput.type = 'text';
    titleInput.id = 'book-title';
    titleInput.name = 'title';
    titleInput.className = 'form-input';
    titleInput.placeholder = 'Masukkan judul buku';
    titleInput.required = true;
    if (book) titleInput.value = book.title || '';

    titleGroup.appendChild(titleLabel);
    titleGroup.appendChild(titleInput);

    // Field: Penulis
    const authorGroup = document.createElement('div');
    authorGroup.className = 'form-group';

    const authorLabel = document.createElement('label');
    authorLabel.htmlFor = 'book-author';
    authorLabel.textContent = 'Penulis *';

    const authorInput = document.createElement('input');
    authorInput.type = 'text';
    authorInput.id = 'book-author';
    authorInput.name = 'author';
    authorInput.className = 'form-input';
    authorInput.placeholder = 'Masukkan nama penulis';
    authorInput.required = true;
    if (book) authorInput.value = book.author || '';

    authorGroup.appendChild(authorLabel);
    authorGroup.appendChild(authorInput);

    // Field: Status
    const statusGroup = document.createElement('div');
    statusGroup.className = 'form-group';

    const statusLabel = document.createElement('label');
    statusLabel.htmlFor = 'book-status';
    statusLabel.textContent = 'Status *';

    const statusSelect = document.createElement('select');
    statusSelect.id = 'book-status';
    statusSelect.name = 'status';
    statusSelect.className = 'form-select';
    statusSelect.required = true;

    const statusOptions = [
      { value: 'ingin-dibaca', label: 'Ingin Dibaca' },
      { value: 'sedang-dibaca', label: 'Sedang Dibaca' },
      { value: 'sudah-dibaca', label: 'Sudah Dibaca' },
    ];

    for (const opt of statusOptions) {
      const option = document.createElement('option');
      option.value = opt.value;
      option.textContent = opt.label;
      if (book && book.status === opt.value) {
        option.selected = true;
      }
      statusSelect.appendChild(option);
    }

    statusGroup.appendChild(statusLabel);
    statusGroup.appendChild(statusSelect);

    // Field: Rating (opsional)
    const ratingGroup = document.createElement('div');
    ratingGroup.className = 'form-group';

    const ratingLabel = document.createElement('label');
    ratingLabel.htmlFor = 'book-rating';
    ratingLabel.textContent = 'Rating (1-5, opsional)';

    const ratingInput = document.createElement('input');
    ratingInput.type = 'number';
    ratingInput.id = 'book-rating';
    ratingInput.name = 'rating';
    ratingInput.className = 'form-input';
    ratingInput.min = '1';
    ratingInput.max = '5';
    ratingInput.placeholder = 'Masukkan rating 1-5';
    if (book && book.rating) ratingInput.value = book.rating;

    ratingGroup.appendChild(ratingLabel);
    ratingGroup.appendChild(ratingInput);

    // Field: Catatan (opsional)
    const notesGroup = document.createElement('div');
    notesGroup.className = 'form-group';

    const notesLabel = document.createElement('label');
    notesLabel.htmlFor = 'book-notes';
    notesLabel.textContent = 'Catatan (opsional, maks 500 karakter)';

    const notesTextarea = document.createElement('textarea');
    notesTextarea.id = 'book-notes';
    notesTextarea.name = 'notes';
    notesTextarea.className = 'form-textarea';
    notesTextarea.placeholder = 'Tulis catatan tentang buku ini...';
    notesTextarea.maxLength = 500;
    notesTextarea.rows = 4;
    if (book && book.notes) notesTextarea.value = book.notes;

    notesGroup.appendChild(notesLabel);
    notesGroup.appendChild(notesTextarea);

    // Tombol submit
    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'btn btn-primary';
    submitBtn.textContent = book ? 'Simpan Perubahan' : 'Tambah Buku';

    form.appendChild(titleGroup);
    form.appendChild(authorGroup);
    form.appendChild(statusGroup);
    form.appendChild(ratingGroup);
    form.appendChild(notesGroup);
    form.appendChild(submitBtn);

    container.appendChild(form);
  },

  /**
   * Render statistik buku ke dalam container.
   * Menampilkan total, inginDibaca, sedangDibaca, sudahDibaca.
   *
   * Requirements: 5.1, 5.2
   *
   * @param {{ total: number, inginDibaca: number, sedangDibaca: number, sudahDibaca: number }} stats
   * @param {HTMLElement} container - Elemen DOM target
   */
  renderBookStats(stats, container) {
    if (!container) return;
    container.innerHTML = '';

    const statsEl = document.createElement('div');
    statsEl.className = 'book-stats';

    const statItems = [
      { label: 'Total Buku', value: stats.total, className: 'stat-total' },
      { label: 'Ingin Dibaca', value: stats.inginDibaca, className: 'stat-ingin' },
      { label: 'Sedang Dibaca', value: stats.sedangDibaca, className: 'stat-sedang' },
      { label: 'Sudah Dibaca', value: stats.sudahDibaca, className: 'stat-sudah' },
    ];

    for (const item of statItems) {
      const statCard = document.createElement('div');
      statCard.className = `stat-card ${item.className}`;

      const statValue = document.createElement('span');
      statValue.className = 'stat-value';
      statValue.textContent = item.value;

      const statLabel = document.createElement('span');
      statLabel.className = 'stat-label';
      statLabel.textContent = item.label;

      statCard.appendChild(statValue);
      statCard.appendChild(statLabel);
      statsEl.appendChild(statCard);
    }

    container.appendChild(statsEl);
  },

  /**
   * Render daftar postingan blog ke dalam container.
   * Menampilkan judul dan tanggal dibuat untuk setiap postingan.
   *
   * Requirements: 6.1, 6.4
   *
   * @param {object[]} posts - Array postingan yang akan di-render
   * @param {HTMLElement} container - Elemen DOM target
   */
  renderPostList(posts, container) {
    if (!container) return;
    container.innerHTML = '';

    if (!posts || posts.length === 0) {
      const emptyMsg = document.createElement('p');
      emptyMsg.className = 'empty-message';
      emptyMsg.textContent = 'Tidak ada postingan yang ditemukan';
      container.appendChild(emptyMsg);
      return;
    }

    const list = document.createElement('ul');
    list.className = 'post-list';

    for (const post of posts) {
      const item = document.createElement('li');
      item.className = 'post-item';
      item.dataset.id = post.id;

      const postLink = document.createElement('a');
      postLink.href = `#/blog/${post.id}`;
      postLink.className = 'post-link';

      const postTitle = document.createElement('h3');
      postTitle.className = 'post-title';
      postTitle.textContent = post.title;

      const postDate = document.createElement('time');
      postDate.className = 'post-date';
      postDate.dateTime = post.createdAt;
      postDate.textContent = formatDate(post.createdAt);

      postLink.appendChild(postTitle);
      postLink.appendChild(postDate);

      const actions = document.createElement('div');
      actions.className = 'post-actions';

      const editBtn = document.createElement('button');
      editBtn.className = 'btn btn-edit';
      editBtn.dataset.action = 'edit';
      editBtn.dataset.id = post.id;
      editBtn.textContent = 'Edit';

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn btn-delete';
      deleteBtn.dataset.action = 'delete';
      deleteBtn.dataset.id = post.id;
      deleteBtn.textContent = 'Hapus';

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);

      item.appendChild(postLink);
      item.appendChild(actions);
      list.appendChild(item);
    }

    container.appendChild(list);
  },

  /**
   * Render form tambah/edit postingan ke dalam container.
   * Jika post null, render form kosong (tambah baru).
   * Jika post diberikan, pre-fill field dengan data postingan tersebut.
   *
   * Requirements: 6.1, 7.1
   *
   * @param {object|null} post - Data postingan untuk pre-fill, atau null untuk form kosong
   * @param {HTMLElement} container - Elemen DOM target
   */
  renderPostForm(post, container) {
    if (!container) return;
    container.innerHTML = '';

    const form = document.createElement('form');
    form.className = 'post-form';
    form.id = 'post-form';
    if (post) {
      form.dataset.id = post.id;
    }

    // Field: Judul
    const titleGroup = document.createElement('div');
    titleGroup.className = 'form-group';

    const titleLabel = document.createElement('label');
    titleLabel.htmlFor = 'post-title';
    titleLabel.textContent = 'Judul Postingan *';

    const titleInput = document.createElement('input');
    titleInput.type = 'text';
    titleInput.id = 'post-title';
    titleInput.name = 'title';
    titleInput.className = 'form-input';
    titleInput.placeholder = 'Masukkan judul postingan';
    titleInput.required = true;
    if (post) titleInput.value = post.title || '';

    titleGroup.appendChild(titleLabel);
    titleGroup.appendChild(titleInput);

    // Field: Konten
    const contentGroup = document.createElement('div');
    contentGroup.className = 'form-group';

    const contentLabel = document.createElement('label');
    contentLabel.htmlFor = 'post-content';
    contentLabel.textContent = 'Konten *';

    const contentTextarea = document.createElement('textarea');
    contentTextarea.id = 'post-content';
    contentTextarea.name = 'content';
    contentTextarea.className = 'form-textarea';
    contentTextarea.placeholder = 'Tulis konten postingan di sini...';
    contentTextarea.required = true;
    contentTextarea.rows = 10;
    if (post) contentTextarea.value = post.content || '';

    contentGroup.appendChild(contentLabel);
    contentGroup.appendChild(contentTextarea);

    // Tombol submit
    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'btn btn-primary';
    submitBtn.textContent = post ? 'Simpan Perubahan' : 'Publikasikan';

    form.appendChild(titleGroup);
    form.appendChild(contentGroup);
    form.appendChild(submitBtn);

    container.appendChild(form);
  },

  /**
   * Render detail postingan ke dalam container.
   * Menampilkan judul, konten, tanggal dibuat, dan tanggal diperbarui.
   *
   * Requirements: 6.5
   *
   * @param {object} post - Data postingan yang akan di-render
   * @param {HTMLElement} container - Elemen DOM target
   */
  renderPostDetail(post, container) {
    if (!container) return;
    container.innerHTML = '';

    if (!post) {
      const errorMsg = document.createElement('p');
      errorMsg.className = 'error-message';
      errorMsg.textContent = 'Postingan tidak ditemukan.';
      container.appendChild(errorMsg);
      return;
    }

    const article = document.createElement('article');
    article.className = 'post-detail';
    article.dataset.id = post.id;

    const title = document.createElement('h1');
    title.className = 'post-detail-title';
    title.textContent = post.title;

    const meta = document.createElement('div');
    meta.className = 'post-meta';

    const createdAt = document.createElement('time');
    createdAt.className = 'post-created-at';
    createdAt.dateTime = post.createdAt;
    createdAt.textContent = `Dibuat: ${formatDate(post.createdAt)}`;

    const updatedAt = document.createElement('time');
    updatedAt.className = 'post-updated-at';
    updatedAt.dateTime = post.updatedAt;
    updatedAt.textContent = `Diperbarui: ${formatDate(post.updatedAt)}`;

    meta.appendChild(createdAt);
    meta.appendChild(updatedAt);

    const content = document.createElement('div');
    content.className = 'post-content';
    // Render konten sebagai teks biasa dengan baris baru yang dipertahankan
    content.style.whiteSpace = 'pre-wrap';
    content.textContent = post.content;

    const actions = document.createElement('div');
    actions.className = 'post-detail-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'btn btn-edit';
    editBtn.dataset.action = 'edit';
    editBtn.dataset.id = post.id;
    editBtn.textContent = 'Edit Postingan';

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn btn-delete';
    deleteBtn.dataset.action = 'delete';
    deleteBtn.dataset.id = post.id;
    deleteBtn.textContent = 'Hapus Postingan';

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    article.appendChild(title);
    article.appendChild(meta);
    article.appendChild(content);
    article.appendChild(actions);

    container.appendChild(article);
  },

  /**
   * Menampilkan dialog konfirmasi dan mengembalikan Promise<boolean>.
   * Menggunakan window.confirm untuk dialog native browser.
   *
   * Requirements: 2.3, 7.3
   *
   * @param {string} message - Pesan yang ditampilkan di dialog konfirmasi
   * @returns {Promise<boolean>} true jika dikonfirmasi, false jika dibatalkan
   */
  showConfirmDialog(message) {
    return Promise.resolve(window.confirm(message));
  },

  /**
   * Menampilkan pesan validasi inline di dalam container.
   * Menghapus pesan validasi sebelumnya sebelum menampilkan yang baru.
   *
   * Requirements: 1.3, 6.3
   *
   * @param {string[]} errors - Array pesan error yang akan ditampilkan
   * @param {HTMLElement} container - Elemen DOM target
   */
  showValidationError(errors, container) {
    if (!container) return;

    // Hapus pesan validasi sebelumnya
    const existing = container.querySelector('.validation-errors');
    if (existing) {
      existing.remove();
    }

    if (!errors || errors.length === 0) return;

    const errorContainer = document.createElement('div');
    errorContainer.className = 'validation-errors';
    errorContainer.setAttribute('role', 'alert');

    const errorList = document.createElement('ul');
    errorList.className = 'error-list';

    for (const error of errors) {
      const errorItem = document.createElement('li');
      errorItem.className = 'error-item';
      errorItem.textContent = error;
      errorList.appendChild(errorItem);
    }

    errorContainer.appendChild(errorList);
    container.insertBefore(errorContainer, container.firstChild);
  },

  /**
   * Menampilkan banner peringatan di dalam container.
   * Menghapus banner peringatan sebelumnya sebelum menampilkan yang baru.
   *
   * Requirements: 8.4
   *
   * @param {string} message - Pesan peringatan yang akan ditampilkan
   * @param {HTMLElement} container - Elemen DOM target
   */
  showWarning(message, container) {
    if (!container) return;

    // Hapus banner peringatan sebelumnya
    const existing = container.querySelector('.warning-banner');
    if (existing) {
      existing.remove();
    }

    const banner = document.createElement('div');
    banner.className = 'warning-banner';
    banner.setAttribute('role', 'alert');
    banner.textContent = message;

    container.insertBefore(banner, container.firstChild);
  },

  /**
   * Menyorot tautan navigasi yang aktif berdasarkan hash saat ini.
   * Menambahkan class 'active' ke tautan yang cocok, menghapus dari yang lain.
   *
   * Requirements: 9.2
   *
   * @param {string} hash - Hash URL saat ini (misal: '#/books', '#/blog')
   */
  highlightNavLink(hash) {
    const navLinks = document.querySelectorAll('.nav-link');
    for (const link of navLinks) {
      const linkHash = link.getAttribute('data-hash') || link.getAttribute('href');
      if (linkHash && hash && hash.startsWith(linkHash)) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    }
  },
};
