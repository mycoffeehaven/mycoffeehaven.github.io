// ==========================================================================
// AROMA KOPI, RASA KENANGAN, DEDICATED CHAPTER DIRECTORY LOGIC
// Includes Detailed Cards vs Compact Grid, Sort Order, Search, and Read Status
// ==========================================================================

(function() {
  'use strict';

  // --- State ---
  let searchQuery = '';
  let viewMode = localStorage.getItem('ak_bab_view_mode') || 'card'; // 'card' or 'compact'
  let sortOrder = 'asc'; // 'asc' (1 -> 17) or 'desc' (17 -> 1)
  let statusFilter = 'all'; // 'all', 'unread', 'read'

  // --- DOM Elements ---
  let els = {};

  window.addEventListener('DOMContentLoaded', () => {
    cacheElements();
    initTheme();
    initScrollProgress();
    initNavbarScroll();
    initMobileDrawer();
    initResumeBanner();
    initDirectoryToolbar();
    renderDirectory();
  });

  function cacheElements() {
    els = {
      navbar: document.getElementById('navbar'),
      scrollBar: document.getElementById('scrollBar'),
      themeToggleBtn: document.getElementById('themeToggleBtn'),
      mobileMenuBtn: document.getElementById('mobileMenuBtn'),
      closeMobileMenuBtn: document.getElementById('closeMobileMenuBtn'),
      mobileDrawer: document.getElementById('mobileDrawer'),
      resumeBanner: document.getElementById('resumeBanner'),
      resumeTextTitle: document.getElementById('resumeTextTitle'),
      resumeTextSub: document.getElementById('resumeTextSub'),
      btnResumeReading: document.getElementById('btnResumeReading'),
      searchInput: document.getElementById('babSearchInput'),
      viewCardBtn: document.getElementById('viewCardBtn'),
      viewCompactBtn: document.getElementById('viewCompactBtn'),
      sortAscBtn: document.getElementById('sortAscBtn'),
      sortDescBtn: document.getElementById('sortDescBtn'),
      statusFilterBtns: document.querySelectorAll('.status-filter-btn'),
      cardsContainer: document.getElementById('babCardsContainer'),
      compactContainer: document.getElementById('babCompactContainer'),
      progressFill: document.getElementById('progressFill'),
      personalReadCount: document.getElementById('personalReadCount'),
      floatingReadBtn: document.getElementById('floatingReadBtn')
    };
  }

  // --- Theme Toggle ---
  const SVG_SUN = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`;
  const SVG_MOON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;

  function initTheme() {
    const saved = localStorage.getItem('ak_theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.setAttribute('data-theme', 'dark');
      document.body.classList.add('dark-mode');
      if (els.themeToggleBtn) els.themeToggleBtn.innerHTML = SVG_SUN;
    } else {
      document.documentElement.removeAttribute('data-theme');
      document.body.classList.remove('dark-mode');
      if (els.themeToggleBtn) els.themeToggleBtn.innerHTML = SVG_MOON;
    }

    if (els.themeToggleBtn) {
      els.themeToggleBtn.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        if (isDark) {
          document.documentElement.removeAttribute('data-theme');
          document.body.classList.remove('dark-mode');
          localStorage.setItem('ak_theme', 'light');
          els.themeToggleBtn.innerHTML = SVG_MOON;
          showToast('Mode Terang diaktifkan');
        } else {
          document.documentElement.setAttribute('data-theme', 'dark');
          document.body.classList.add('dark-mode');
          localStorage.setItem('ak_theme', 'dark');
          els.themeToggleBtn.innerHTML = SVG_SUN;
          showToast('Mode Gelap diaktifkan');
        }
      });
    }
  }

  function initScrollProgress() {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const pct = total > 0 ? (scrollY / total) * 100 : 0;
      if (els.scrollBar) els.scrollBar.style.width = pct + '%';
    });
  }

  function initNavbarScroll() {
    window.addEventListener('scroll', () => {
      if (els.navbar) {
        els.navbar.classList.toggle('scrolled', window.scrollY > 40);
      }
    });
  }

  function initMobileDrawer() {
    if (els.mobileMenuBtn && els.mobileDrawer) {
      els.mobileMenuBtn.addEventListener('click', () => els.mobileDrawer.classList.add('open'));
    }
    if (els.closeMobileMenuBtn && els.mobileDrawer) {
      els.closeMobileMenuBtn.addEventListener('click', () => els.mobileDrawer.classList.remove('open'));
    }
    if (els.mobileDrawer) {
      els.mobileDrawer.addEventListener('click', (e) => {
        if (e.target === els.mobileDrawer) els.mobileDrawer.classList.remove('open');
      });
    }
  }

  // --- Resume Reading Banner ---
  function initResumeBanner() {
    if (sessionStorage.getItem('ak_dismiss_resume') === '1') return;
    const lastChapterNum = parseInt(localStorage.getItem('ak_last_chapter'));
    if (!lastChapterNum || isNaN(lastChapterNum) || typeof NOVEL_CHAPTERS === 'undefined') return;

    const chapter = NOVEL_CHAPTERS.find(c => c.num === lastChapterNum);
    if (!chapter || !chapter.available) return;

    if (els.resumeBanner && els.resumeTextTitle && els.resumeTextSub && els.btnResumeReading) {
      els.resumeTextTitle.textContent = `Lanjutkan Membaca: Bab ${chapter.num}, ${chapter.title}`;
      els.resumeTextSub.textContent = `Terakhir kali kamu membaca novel ini sampai di bab ini. Klik untuk lanjut.`;
      els.btnResumeReading.href = `baca.html?bab=${chapter.num}`;
      els.resumeBanner.classList.add('active');

      const btnDismiss = document.getElementById('btnDismissResume');
      if (btnDismiss) {
        btnDismiss.addEventListener('click', () => {
          els.resumeBanner.classList.remove('active');
          sessionStorage.setItem('ak_dismiss_resume', '1');
        });
      }
    }

    if (els.floatingReadBtn) {
      els.floatingReadBtn.href = `baca.html?bab=${chapter.num}`;
      els.floatingReadBtn.innerHTML = `<span>Lanjut Bab ${chapter.num}</span><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`;
    }
  }

  // --- Toolbar Handlers ---
  function initDirectoryToolbar() {
    if (els.searchInput) {
      els.searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        renderDirectory();
      });
    }

    // View mode toggle
    if (els.viewCardBtn && els.viewCompactBtn) {
      updateViewModeButtons();
      els.viewCardBtn.addEventListener('click', () => {
        viewMode = 'card';
        localStorage.setItem('ak_bab_view_mode', 'card');
        updateViewModeButtons();
        renderDirectory();
      });
      els.viewCompactBtn.addEventListener('click', () => {
        viewMode = 'compact';
        localStorage.setItem('ak_bab_view_mode', 'compact');
        updateViewModeButtons();
        renderDirectory();
      });
    }

    // Sort order toggle
    if (els.sortAscBtn && els.sortDescBtn) {
      els.sortAscBtn.addEventListener('click', () => {
        sortOrder = 'asc';
        els.sortAscBtn.classList.add('active');
        els.sortDescBtn.classList.remove('active');
        renderDirectory();
      });
      els.sortDescBtn.addEventListener('click', () => {
        sortOrder = 'desc';
        els.sortDescBtn.classList.add('active');
        els.sortAscBtn.classList.remove('active');
        renderDirectory();
      });
    }

    // Status filter tabs
    if (els.statusFilterBtns) {
      els.statusFilterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          els.statusFilterBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          statusFilter = btn.dataset.status || 'all';
          renderDirectory();
        });
      });
    }

    // Update Progress
    setTimeout(() => {
      if (els.progressFill && NOVEL_INFO) {
        els.progressFill.style.width = `${NOVEL_INFO.completionPercent}%`;
      }
    }, 300);
  }

  function updateViewModeButtons() {
    if (!els.viewCardBtn || !els.viewCompactBtn) return;
    if (viewMode === 'compact') {
      els.viewCompactBtn.classList.add('active');
      els.viewCardBtn.classList.remove('active');
      if (els.cardsContainer) els.cardsContainer.style.display = 'none';
      if (els.compactContainer) els.compactContainer.style.display = 'grid';
    } else {
      els.viewCardBtn.classList.add('active');
      els.viewCompactBtn.classList.remove('active');
      if (els.cardsContainer) els.cardsContainer.style.display = 'flex';
      if (els.compactContainer) els.compactContainer.style.display = 'none';
    }
  }

  // --- Rendering Directory ---
  function renderDirectory() {
    if (typeof NOVEL_CHAPTERS === 'undefined') return;

    const readList = JSON.parse(localStorage.getItem('ak_read_chapters') || '[]');

    if (els.personalReadCount) {
      els.personalReadCount.textContent = `${readList.length} dari ${NOVEL_CHAPTERS.length} Bab Selesai Dibaca`;
    }

    let list = [...NOVEL_CHAPTERS];

    // Status filter
    if (statusFilter === 'read') {
      list = list.filter(ch => readList.includes(ch.num));
    } else if (statusFilter === 'unread') {
      list = list.filter(ch => !readList.includes(ch.num));
    }

    // Search query
    if (searchQuery) {
      list = list.filter(ch => {
        const text = `${ch.num} ${ch.title} ${ch.synopsis}`.toLowerCase();
        return text.includes(searchQuery);
      });
    }

    // Sort order
    if (sortOrder === 'desc') {
      list.sort((a, b) => b.num - a.num);
    } else {
      list.sort((a, b) => a.num - b.num);
    }

    // Handle Empty State
    if (list.length === 0) {
      const emptyHtml = `
        <div style="grid-column: 1 / -1; width: 100%; text-align: center; padding: 4rem 1rem; background: var(--bg-surface); border-radius: var(--radius-lg); border: 1px dashed var(--border-soft);">
          <h4 style="font-family: var(--font-serif); font-size: 1.3rem; margin-bottom: 0.5rem;">Tidak Ada Bab yang Cocok</h4>
          <p style="font-size: 0.9rem; color: var(--text-muted);">Coba gunakan kata kunci lain atau ubah filter status baca.</p>
        </div>
      `;
      if (els.cardsContainer) els.cardsContainer.innerHTML = emptyHtml;
      if (els.compactContainer) els.compactContainer.innerHTML = emptyHtml;
      return;
    }

    // Render Detailed Cards
    if (els.cardsContainer) {
      els.cardsContainer.innerHTML = list.map(ch => {
        const isRead = readList.includes(ch.num);
        return `
          <div class="chapter-preview-card ${!ch.available ? 'locked' : ''} ${isRead ? 'read' : ''}">
            <div class="chapter-num-col">
              <span class="chapter-big-num">${String(ch.num).padStart(2, '0')}</span>
              <span class="chapter-read-indicator" title="Sudah Dibaca">Selesai</span>
            </div>

            <div class="chapter-content-col">
              <div class="chapter-card-header">
                <h3 class="chapter-card-title">${ch.title}</h3>
                <div class="chapter-badges-group">
                  <span class="badge-tag ${ch.available ? 'badge-available' : 'badge-locked'}">
                    ${ch.available ? 'Tersedia' : 'Segera Hadir'}
                  </span>
                </div>
              </div>

              <p class="chapter-synopsis-text">${ch.synopsis}</p>

              <div class="chapter-card-footer">
                <div class="chapter-actions-group">
                  ${ch.available ? `
                    <a href="baca.html?bab=${ch.num}" class="btn-read-chapter">
                      <span>Baca Sekarang</span>
                      <span>→</span>
                    </a>
                    <a href="pdf-viewer.html?bab=${ch.num}" class="btn-pdf-chapter" title="Buka versi dokumen PDF">
                      <span>PDF</span>
                    </a>
                  ` : `
                    <span style="font-size:0.82rem; color:var(--text-muted); font-style:italic;">Dalam Penulisan</span>
                  `}
                </div>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }

    // Render Compact Grid Tiles (Ultra-fast scanning without fatigue)
    if (els.compactContainer) {
      els.compactContainer.innerHTML = list.map(ch => {
        const isRead = readList.includes(ch.num);
        return `
          <a href="${ch.available ? `baca.html?bab=${ch.num}` : '#'}" class="compact-tile ${isRead ? 'read' : ''} ${!ch.available ? 'disabled' : ''}">
            <div class="compact-tile-top">
              <span class="compact-tile-num">Bab ${String(ch.num).padStart(2, '0')}</span>
              <span class="compact-tile-status">${isRead ? 'Selesai' : (ch.available ? 'Tersedia' : 'Hadir')}</span>
            </div>
            <h4 class="compact-tile-title">${ch.title}</h4>
            <div class="compact-tile-arrow">
              <span>${ch.available ? 'Baca' : 'Segera'}</span>
              <span>→</span>
            </div>
          </a>
        `;
      }).join('');
    }
  }


  function showToast(msg) {
    let toast = document.getElementById('akToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'akToast';
      toast.className = 'toast-msg';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast.timeoutId);
    toast.timeoutId = setTimeout(() => {
      toast.classList.remove('show');
    }, 2200);
  }

})();
