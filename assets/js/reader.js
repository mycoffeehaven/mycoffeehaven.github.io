// ==========================================================================
// AROMA KOPI, RASA KENANGAN - NOVEL READER LOGIC
// Clean, professional, emoji-free reader engine with keyboard & touch navigation
// ==========================================================================

(function() {
  'use strict';

  // --- State Variables ---
  let currentChapterNum = 1;
  const globalThemeInit = localStorage.getItem('ak_theme');
  const prefersDarkInit = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isGlobalDarkInit = globalThemeInit === 'dark' || (!globalThemeInit && prefersDarkInit);
  let readerTheme = localStorage.getItem('ak_reader_theme') || (isGlobalDarkInit ? 'theme-dark' : 'theme-sepia');
  let readerFontSize = parseInt(localStorage.getItem('ak_font_size')) || 18;
  let readerFontFamily = localStorage.getItem('ak_font_family') || 'font-serif';
  let readChapters = JSON.parse(localStorage.getItem('ak_read_chapters') || '[]');
  let bookmarks = JSON.parse(localStorage.getItem('ak_bookmarks') || '[]');

  // Touch Swipe Variables
  let touchStartX = 0;
  let touchEndX = 0;
  let touchStartY = 0;
  let touchEndY = 0;

  // DOM Elements
  let els = {};

  window.addEventListener('DOMContentLoaded', () => {
    cacheElements();
    applyInitialSettings();
    parseUrlAndLoadChapter();
    setupEventListeners();
    setupScrollProgress();
    setupKeyboardShortcuts();
    setupTouchGestures();
    buildTableOfContents();
  });

  function cacheElements() {
    els = {
      body: document.body,
      progressBar: document.getElementById('readingProgressBar'),
      header: document.getElementById('readerHeader'),
      chapterPill: document.getElementById('headerChapterPill'),
      chapterTitleSmall: document.getElementById('headerChapterTitle'),
      chapterBadge: document.getElementById('chapterNumberBadge'),
      chapterMainTitle: document.getElementById('chapterMainTitle'),
      novelContent: document.getElementById('novelContent'),
      completionCard: document.getElementById('chapterCompletionCard'),
      completionDesc: document.getElementById('completionDesc'),
      btnNextBig: document.getElementById('btnNextBig'),
      prevBtn: document.getElementById('prevChapterBtn'),
      nextBtn: document.getElementById('nextChapterBtn'),
      tocTriggerText: document.getElementById('tocTriggerText'),
      bookmarkBtn: document.getElementById('bookmarkBtn'),
      settingsModal: document.getElementById('settingsModal'),
      tocDrawer: document.getElementById('tocDrawer'),
      tocList: document.getElementById('tocList'),
      pdfModal: document.getElementById('pdfModal'),
      pdfFrame: document.getElementById('pdfFrame'),
      pdfTitle: document.getElementById('pdfModalTitle'),
      fontSizeDisplay: document.getElementById('fontSizeDisplay'),
      themeToggleBtn: document.getElementById('readerThemeToggleBtn'),
      toast: document.getElementById('readerToast')
    };
  }

  function applyInitialSettings() {
    els.body.classList.remove('theme-sepia', 'theme-light', 'theme-coffee', 'theme-dark');
    els.body.classList.add(readerTheme);
    syncGlobalThemeWithReader(readerTheme);
    updateActiveThemeButton();
    updateThemeToggleIcon();

    els.body.classList.remove('font-serif', 'font-sans');
    els.body.classList.add(readerFontFamily);
    updateActiveFontButton();

    updateFontSize(readerFontSize);
  }

  function parseUrlAndLoadChapter() {
    const params = new URLSearchParams(window.location.search);
    const babParam = parseInt(params.get('bab'));

    if (babParam && !isNaN(babParam)) {
      currentChapterNum = babParam;
    } else {
      const last = parseInt(localStorage.getItem('ak_last_chapter'));
      currentChapterNum = (last && !isNaN(last)) ? last : 1;
    }

    loadChapter(currentChapterNum, false);
  }

  function loadChapter(num, smoothScroll = true) {
    if (typeof NOVEL_CHAPTERS === 'undefined') {
      console.error('NOVEL_CHAPTERS data is not loaded.');
      return;
    }

    const chapter = NOVEL_CHAPTERS.find(c => c.num === num);
    if (!chapter) {
      showToast('Bab tidak ditemukan');
      return;
    }

    if (!chapter.available) {
      showToast(`Bab ${num} masih dalam proses penulisan`);
      return;
    }

    currentChapterNum = num;

    const url = new URL(window.location);
    url.searchParams.set('bab', num);
    window.history.pushState({}, '', url);

    localStorage.setItem('ak_last_chapter', num);
    markChapterAsRead(num);

    document.title = `Bab ${num}: ${chapter.title} | Aroma Kopi, Rasa Kenangan`;

    if (els.chapterPill) els.chapterPill.textContent = `Bab ${String(num).padStart(2, '0')}`;
    if (els.chapterTitleSmall) els.chapterTitleSmall.textContent = chapter.title;

    if (els.chapterBadge) els.chapterBadge.textContent = `Bab ${String(num).padStart(2, '0')}`;
    if (els.chapterMainTitle) els.chapterMainTitle.textContent = chapter.title;

    renderParagraphs(chapter.paragraphs);
    updateCompletionCard(chapter);
    updateNavButtons();
    updateBookmarkButton();
    updateTocActive();

    if (smoothScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo(0, 0);
    }
  }

  function renderParagraphs(paragraphs) {
    if (!els.novelContent) return;

    if (!paragraphs || paragraphs.length === 0) {
      els.novelContent.innerHTML = `<p style="text-align:center; padding: 3rem 0; font-style:italic;">Bab ini sedang dalam proses penyusunan draft.</p>`;
      return;
    }

    const html = paragraphs.map((item) => {
      if (typeof item === 'string') {
        const trimmed = item.trim();
        const isSceneBreak = trimmed === '***' || trimmed === '---' || trimmed === '* * *';
        if (isSceneBreak) {
          return `<div class="scene-break">◆ ◆ ◆</div>`;
        }
        return `<p>${trimmed}</p>`;
      }

      if (item && typeof item === 'object') {
        switch (item.type) {
          case 'break':
            return `<div class="scene-break">◆ ◆ ◆</div>`;
          case 'pov':
            return `<div class="pov-heading">${item.html || ''}</div>`;
          case 'center':
            return `<div class="center-line">${item.html || ''}</div>`;
          case 'subheading':
            return `<div class="sub-heading">${item.html || ''}</div>`;
          case 'quote':
            return `<p class="quote-indent">${item.html || ''}</p>`;
          default:
            return `<p>${item.html || ''}</p>`;
        }
      }

      return '';
    }).join('\n');

    els.novelContent.innerHTML = html;
  }

  function updateCompletionCard(chapter) {
    const nextChapter = NOVEL_CHAPTERS.find(c => c.num === currentChapterNum + 1);

    if (nextChapter && nextChapter.available) {
      if (els.completionDesc) {
        els.completionDesc.textContent = `Lanjutkan perjalanan Rei dan Arletta di Bab ${nextChapter.num}: "${nextChapter.title}".`;
      }
      if (els.btnNextBig) {
        els.btnNextBig.style.display = 'inline-flex';
        els.btnNextBig.textContent = `Baca Bab ${nextChapter.num} →`;
        els.btnNextBig.onclick = () => loadChapter(nextChapter.num);
      }
    } else {
      if (els.completionDesc) {
        els.completionDesc.textContent = `Kamu telah sampai di bab terbaru yang tersedia. Bab berikutnya segera hadir dalam pembaruan berkala.`;
      }
      if (els.btnNextBig) {
        els.btnNextBig.style.display = 'none';
      }
    }
  }

  function updateNavButtons() {
    const prevChapter = NOVEL_CHAPTERS.find(c => c.num === currentChapterNum - 1);
    const nextChapter = NOVEL_CHAPTERS.find(c => c.num === currentChapterNum + 1);

    // Prev Button
    if (prevChapter && prevChapter.available) {
      els.prevBtn.disabled = false;
      els.prevBtn.innerHTML = `← Bab ${prevChapter.num}`;
      els.prevBtn.onclick = () => loadChapter(prevChapter.num);
    } else {
      els.prevBtn.disabled = true;
      els.prevBtn.innerHTML = `← Sebelumnya`;
      els.prevBtn.onclick = null;
    }

    // Next Button
    if (nextChapter && nextChapter.available) {
      els.nextBtn.disabled = false;
      els.nextBtn.innerHTML = `Bab ${nextChapter.num} →`;
      els.nextBtn.className = 'reader-nav-btn primary';
      els.nextBtn.onclick = () => loadChapter(nextChapter.num);
    } else if (nextChapter && !nextChapter.available) {
      els.nextBtn.disabled = true;
      els.nextBtn.innerHTML = `Bab ${nextChapter.num} (Segera)`;
      els.nextBtn.className = 'reader-nav-btn';
      els.nextBtn.onclick = null;
    } else {
      els.nextBtn.disabled = true;
      els.nextBtn.innerHTML = `Akhir Bab`;
      els.nextBtn.className = 'reader-nav-btn';
      els.nextBtn.onclick = null;
    }

    if (els.tocTriggerText) {
      els.tocTriggerText.innerHTML = `Bab ${currentChapterNum} <span class="keyboard-hint">(Daftar Bab)</span>`;
    }
  }

  // --- Reading Progress Tracker ---
  function setupScrollProgress() {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;

      if (els.progressBar) {
        els.progressBar.style.width = pct + '%';
      }
    });
  }

  // --- Keyboard Shortcuts ---
  function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === 'ArrowLeft' || e.key === 'k') {
        e.preventDefault();
        navigateToChapter(currentChapterNum - 1);
      } else if (e.key === 'ArrowRight' || e.key === 'j') {
        e.preventDefault();
        navigateToChapter(currentChapterNum + 1);
      } else if (e.key === 'h' || e.key === 'H') {
        window.location.href = 'index.html';
      } else if (e.key === 'b' || e.key === 'B') {
        toggleBookmark();
      } else if (e.key === 't' || e.key === 'T') {
        cycleTheme();
      } else if (e.key === 'Escape') {
        closeModals();
      }
    });
  }

  function navigateToChapter(num) {
    const target = NOVEL_CHAPTERS.find(c => c.num === num);
    if (!target) return;
    if (!target.available) {
      showToast(`Bab ${num} belum tersedia`);
      return;
    }
    loadChapter(num);
  }

  // --- Mobile Touch Gestures (Swipe Next/Prev) ---
  function setupTouchGestures() {
    document.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      touchEndY = e.changedTouches[0].screenY;
      handleSwipe();
    }, { passive: true });
  }

  function handleSwipe() {
    const diffX = touchEndX - touchStartX;
    const diffY = touchEndY - touchStartY;

    if (Math.abs(diffX) > 90 && Math.abs(diffX) > Math.abs(diffY) * 1.8) {
      if (diffX < 0) {
        navigateToChapter(currentChapterNum + 1);
      } else {
        navigateToChapter(currentChapterNum - 1);
      }
    }
  }

  // --- Table of Contents Drawer ---
  function buildTableOfContents() {
    if (!els.tocList || typeof NOVEL_CHAPTERS === 'undefined') return;

    els.tocList.innerHTML = '';

    NOVEL_CHAPTERS.forEach(ch => {
      const isRead = readChapters.includes(ch.num);
      const isActive = ch.num === currentChapterNum;

      const a = document.createElement('a');
      a.className = `toc-item-link ${isActive ? 'active' : ''} ${!ch.available ? 'locked' : ''}`;
      a.href = ch.available ? `baca.html?bab=${ch.num}` : '#';
      a.dataset.num = ch.num;

      a.innerHTML = `
        <span class="toc-num">${String(ch.num).padStart(2, '0')}</span>
        <div class="toc-info">
          <div class="toc-title">${ch.title}</div>
          <div class="toc-sub">${ch.available ? (ch.pov ? 'POV: ' + ch.pov : 'Tersedia') : 'Belum Tersedia'}</div>
        </div>
        ${isRead ? '<span class="toc-badge-read">Selesai</span>' : ''}
      `;

      if (ch.available) {
        a.addEventListener('click', (e) => {
          e.preventDefault();
          loadChapter(ch.num);
          closeToc();
        });
      } else {
        a.addEventListener('click', (e) => {
          e.preventDefault();
          showToast(`Bab ${ch.num} belum tersedia`);
        });
      }

      els.tocList.appendChild(a);
    });
  }

  function updateTocActive() {
    if (!els.tocList) return;
    const items = els.tocList.querySelectorAll('.toc-item-link');
    items.forEach(item => {
      const num = parseInt(item.dataset.num);
      item.classList.toggle('active', num === currentChapterNum);
    });
  }

  // --- Read Tracking & Bookmarks ---
  function markChapterAsRead(num) {
    if (!readChapters.includes(num)) {
      readChapters.push(num);
      localStorage.setItem('ak_read_chapters', JSON.stringify(readChapters));
      buildTableOfContents();
    }
  }

  function toggleBookmark() {
    const idx = bookmarks.indexOf(currentChapterNum);
    if (idx === -1) {
      bookmarks.push(currentChapterNum);
      showToast(`Bab ${currentChapterNum} disimpan ke bookmark`);
    } else {
      bookmarks.splice(idx, 1);
      showToast(`Tanda bookmark Bab ${currentChapterNum} dilepas`);
    }
    localStorage.setItem('ak_bookmarks', JSON.stringify(bookmarks));
    updateBookmarkButton();
  }

  function updateBookmarkButton() {
    if (!els.bookmarkBtn) return;
    const isBookmarked = bookmarks.includes(currentChapterNum);
    els.bookmarkBtn.classList.toggle('active', isBookmarked);
    els.bookmarkBtn.title = isBookmarked ? 'Bab ini tersimpan di bookmark' : 'Bookmark bab ini';
  }

  // --- Settings (Theme, Font, Size) ---
  function updateFontSize(deltaOrAbsolute) {
    if (typeof deltaOrAbsolute === 'number' && deltaOrAbsolute > 10) {
      readerFontSize = deltaOrAbsolute;
    } else {
      readerFontSize = Math.min(26, Math.max(14, readerFontSize + deltaOrAbsolute));
    }

    localStorage.setItem('ak_font_size', readerFontSize);
    document.documentElement.style.setProperty('--reader-font-size', `${readerFontSize}px`);

    if (els.fontSizeDisplay) {
      els.fontSizeDisplay.textContent = `${readerFontSize}px`;
    }
  }

  const SVG_SUN = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>';
  const SVG_MOON = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';

  function updateThemeToggleIcon() {
    if (!els.themeToggleBtn) return;
    const isDark = (readerTheme === 'theme-dark' || readerTheme === 'theme-coffee');
    els.themeToggleBtn.innerHTML = isDark ? SVG_SUN : SVG_MOON;
    els.themeToggleBtn.title = isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap';
    els.themeToggleBtn.setAttribute('aria-label', isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap');
  }

  function syncGlobalThemeWithReader(themeName) {
    const isDark = (themeName === 'theme-dark' || themeName === 'theme-coffee');
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('ak_theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('ak_theme', 'light');
    }
  }

  function setTheme(themeName, showToastMsg = true) {
    readerTheme = themeName;
    localStorage.setItem('ak_reader_theme', themeName);
    els.body.classList.remove('theme-sepia', 'theme-light', 'theme-coffee', 'theme-dark');
    els.body.classList.add(themeName);
    syncGlobalThemeWithReader(themeName);
    updateActiveThemeButton();
    updateThemeToggleIcon();

    if (showToastMsg) {
      const toastNames = {
        'theme-sepia': 'Tema Krem Kopi diaktifkan',
        'theme-light': 'Mode Terang diaktifkan',
        'theme-coffee': 'Tema Kopi Espresso diaktifkan',
        'theme-dark': 'Mode Gelap diaktifkan'
      };
      showToast(toastNames[themeName] || 'Tema tampilan diubah');
    }
  }

  function toggleQuickTheme() {
    if (readerTheme === 'theme-dark' || readerTheme === 'theme-coffee') {
      setTheme('theme-sepia');
    } else {
      setTheme('theme-dark');
    }
  }

  function cycleTheme() {
    const themes = ['theme-sepia', 'theme-light', 'theme-coffee', 'theme-dark'];
    const idx = themes.indexOf(readerTheme);
    const nextTheme = themes[(idx + 1) % themes.length];
    setTheme(nextTheme);
  }

  function setFontFamily(fontClass) {
    readerFontFamily = fontClass;
    localStorage.setItem('ak_font_family', fontClass);
    els.body.classList.remove('font-serif', 'font-sans');
    els.body.classList.add(fontClass);
    updateActiveFontButton();
  }

  function updateActiveThemeButton() {
    document.querySelectorAll('.theme-pill-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.theme === readerTheme);
    });
  }

  function updateActiveFontButton() {
    document.querySelectorAll('.btn-font-family').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.font === readerFontFamily);
    });
  }

  // --- PDF Original View Mode ---
  function openPdfModal() {
    const chapter = NOVEL_CHAPTERS.find(c => c.num === currentChapterNum);
    if (!chapter || !chapter.pdfFile) {
      showToast('File PDF belum tersedia');
      return;
    }

    if (els.pdfTitle) els.pdfTitle.textContent = `Dokumen PDF Bab ${currentChapterNum}: ${chapter.title}`;
    if (els.pdfFrame) els.pdfFrame.src = `${chapter.pdfFile}#view=FitH&toolbar=1`;
    if (els.pdfModal) els.pdfModal.classList.add('open');
  }

  function closePdfModal() {
    if (els.pdfFrame) els.pdfFrame.src = '';
    if (els.pdfModal) els.pdfModal.classList.remove('open');
  }

  function downloadCurrentPdf() {
    const chapter = NOVEL_CHAPTERS.find(c => c.num === currentChapterNum);
    if (!chapter || !chapter.pdfFile) {
      showToast('File PDF belum tersedia');
      return;
    }

    const a = document.createElement('a');
    a.href = chapter.pdfFile;
    a.download = `Aroma_Kopi_Bab_${chapter.num}_${chapter.title.replace(/\s+/g, '_')}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('Mengunduh draft PDF asli...');
  }

  // --- Modals & Drawer Management ---
  function openSettings() {
    if (els.settingsModal) els.settingsModal.classList.add('open');
  }

  function closeSettings() {
    if (els.settingsModal) els.settingsModal.classList.remove('open');
  }

  function openToc() {
    if (els.tocDrawer) els.tocDrawer.classList.add('open');
  }

  function closeToc() {
    if (els.tocDrawer) els.tocDrawer.classList.remove('open');
  }

  function closeModals() {
    closeSettings();
    closeToc();
    closePdfModal();
  }

  // --- Toast Notification Helper ---
  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(els.toastTimeout);
    els.toastTimeout = setTimeout(() => {
      els.toast.classList.remove('show');
    }, 2400);
  }

  // --- Event Listeners Setup ---
  function setupEventListeners() {
    if (els.themeToggleBtn) {
      els.themeToggleBtn.addEventListener('click', toggleQuickTheme);
    }

    if (els.bookmarkBtn) {
      els.bookmarkBtn.addEventListener('click', toggleBookmark);
    }

    const tocOpenBtn = document.getElementById('openTocBtn');
    if (tocOpenBtn) tocOpenBtn.addEventListener('click', openToc);
    const tocTrigger = document.getElementById('readerTocTrigger');
    if (tocTrigger) tocTrigger.addEventListener('click', openToc);
    const tocCloseBtn = document.getElementById('closeTocBtn');
    if (tocCloseBtn) tocCloseBtn.addEventListener('click', closeToc);
    if (els.tocDrawer) {
      els.tocDrawer.addEventListener('click', (e) => {
        if (e.target === els.tocDrawer) closeToc();
      });
    }

    const settingsBtn = document.getElementById('openSettingsBtn');
    if (settingsBtn) settingsBtn.addEventListener('click', openSettings);
    const settingsCloseBtn = document.getElementById('closeSettingsBtn');
    if (settingsCloseBtn) settingsCloseBtn.addEventListener('click', closeSettings);
    if (els.settingsModal) {
      els.settingsModal.addEventListener('click', (e) => {
        if (e.target === els.settingsModal) closeSettings();
      });
    }

    document.querySelectorAll('.theme-pill-btn').forEach(btn => {
      btn.addEventListener('click', () => setTheme(btn.dataset.theme));
    });

    document.querySelectorAll('.btn-font-family').forEach(btn => {
      btn.addEventListener('click', () => setFontFamily(btn.dataset.font));
    });

    const fontDec = document.getElementById('fontDecBtn');
    const fontInc = document.getElementById('fontIncBtn');
    if (fontDec) fontDec.addEventListener('click', () => updateFontSize(-1));
    if (fontInc) fontInc.addEventListener('click', () => updateFontSize(1));

    const openPdfBtn = document.getElementById('openPdfBtn');
    if (openPdfBtn) openPdfBtn.addEventListener('click', openPdfModal);
    const closePdfBtn = document.getElementById('closePdfBtn');
    if (closePdfBtn) closePdfBtn.addEventListener('click', closePdfModal);
    const downloadPdfBtn = document.getElementById('downloadPdfBtn');
    if (downloadPdfBtn) downloadPdfBtn.addEventListener('click', downloadCurrentPdf);
    if (els.pdfModal) {
      els.pdfModal.addEventListener('click', (e) => {
        if (e.target === els.pdfModal) closePdfModal();
      });
    }

    window.addEventListener('popstate', () => {
      const params = new URLSearchParams(window.location.search);
      const b = parseInt(params.get('bab'));
      if (b && !isNaN(b) && b !== currentChapterNum) {
        loadChapter(b, true);
      }
    });
  }

})();
