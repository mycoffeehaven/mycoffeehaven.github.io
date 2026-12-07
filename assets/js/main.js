// ==========================================================================
// AROMA KOPI, RASA KENANGAN, MAIN HOMEPAGE LOGIC
// Clean, professional, emoji-free interactions with character image support
// ==========================================================================

(function() {
  'use strict';

  // --- State ---
  let searchQuery = '';
  let activeCharCategory = 'all';

  // --- DOM Elements ---
  let els = {};

  window.addEventListener('DOMContentLoaded', () => {
    cacheElements();
    initTheme();
    initScrollProgress();
    initNavbarScroll();
    initMobileDrawer();
    initResumeBanner();
    initCharacterSection();
    initChapterDirectory();
    initGuestbook();
  });

  function cacheElements() {
    els = {
      body: document.body,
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
      charTabs: document.getElementById('charTabs'),
      charGrid: document.getElementById('charGrid'),
      chapterSearchInput: document.getElementById('chapterSearchInput'),
      chaptersContainer: document.getElementById('chaptersContainer'),
      progressFill: document.getElementById('progressFill'),
      guestbookGrid: document.getElementById('guestbookGrid'),
      noteForm: document.getElementById('noteForm'),
      floatingReadBtn: document.getElementById('floatingReadBtn')
    };
  }

  // --- Theme Management with Clean SVGs ---
  const SVG_SUN = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`;
  const SVG_MOON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;

  function initTheme() {
    const saved = localStorage.getItem('ak_theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (saved === 'dark' || (!saved && prefersDark)) {
      enableDarkMode(false);
    } else {
      enableLightMode(false);
    }

    if (els.themeToggleBtn) {
      els.themeToggleBtn.addEventListener('click', toggleTheme);
    }
  }

  function toggleTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      enableLightMode(true);
    } else {
      enableDarkMode(true);
    }
  }

  function enableDarkMode(toast = true) {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.body.classList.add('dark-mode');
    localStorage.setItem('ak_theme', 'dark');
    if (els.themeToggleBtn) els.themeToggleBtn.innerHTML = SVG_SUN;
    if (toast) showToast('Mode Gelap diaktifkan');
  }

  function enableLightMode(toast = true) {
    document.documentElement.removeAttribute('data-theme');
    document.body.classList.remove('dark-mode');
    localStorage.setItem('ak_theme', 'light');
    if (els.themeToggleBtn) els.themeToggleBtn.innerHTML = SVG_MOON;
    if (toast) showToast('Mode Terang diaktifkan');
  }

  // --- Scroll Progress & Navbar State ---
  function initScrollProgress() {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const pct = total > 0 ? (scrollY / total) * 100 : 0;
      if (els.scrollBar) els.scrollBar.style.width = pct + '%';
    });
  }

  function initNavbarScroll() {
    const syncNavbarHeight = () => {
      if (els.navbar) {
        document.documentElement.style.setProperty('--navbar-height', `${els.navbar.offsetHeight}px`);
      }
    };
    syncNavbarHeight();
    window.addEventListener('resize', syncNavbarHeight);

    window.addEventListener('scroll', () => {
      if (els.navbar) {
        els.navbar.classList.toggle('scrolled', window.scrollY > 40);
      }
    });
  }

  // --- Mobile Drawer ---
  function initMobileDrawer() {
    if (els.mobileMenuBtn && els.mobileDrawer) {
      els.mobileMenuBtn.addEventListener('click', () => {
        els.mobileDrawer.classList.add('open');
      });
    }

    if (els.closeMobileMenuBtn && els.mobileDrawer) {
      els.closeMobileMenuBtn.addEventListener('click', () => {
        els.mobileDrawer.classList.remove('open');
      });
    }

    if (els.mobileDrawer) {
      els.mobileDrawer.addEventListener('click', (e) => {
        if (e.target === els.mobileDrawer) {
          els.mobileDrawer.classList.remove('open');
        }
      });

      els.mobileDrawer.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          els.mobileDrawer.classList.remove('open');
        });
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
      els.resumeTextTitle.textContent = `Bab ${chapter.num} · ${chapter.title}`;
      els.resumeTextSub.textContent = `Lanjutkan dari bab terakhir yang kamu baca.`;
      els.btnResumeReading.href = `baca.html?bab=${chapter.num}`;
      els.resumeBanner.classList.add('active');
      document.body.classList.add('has-resume-banner');

      if (els.navbar) {
        document.documentElement.style.setProperty('--navbar-height', `${els.navbar.offsetHeight}px`);
      }

      const btnDismiss = document.getElementById('btnDismissResume');
      if (btnDismiss) {
        btnDismiss.addEventListener('click', () => {
          els.resumeBanner.classList.remove('active');
          document.body.classList.remove('has-resume-banner');
          sessionStorage.setItem('ak_dismiss_resume', '1');
        });
      }
    }

    if (els.mobileDrawer) {
      const mobileCta = els.mobileDrawer.querySelector('.btn-primary-hero');
      if (mobileCta) {
        mobileCta.href = `baca.html?bab=${chapter.num}`;
        mobileCta.innerHTML = `<span>Lanjut Bab ${chapter.num}</span><span>→</span>`;
      }
    }

    if (els.floatingReadBtn) {
      els.floatingReadBtn.href = `baca.html?bab=${chapter.num}`;
      els.floatingReadBtn.innerHTML = `<span>Lanjut Bab ${chapter.num}</span><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`;
    }
  }

  // --- Character Section with Photo & Fallback to Initials ---
  function initCharacterSection() {
    if (typeof NOVEL_INFO === 'undefined' || !NOVEL_INFO.characters) return;

    if (els.charTabs) {
      renderCharacters(NOVEL_INFO.characters);
      const tabBtns = els.charTabs.querySelectorAll('.char-tab-btn');
      tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          tabBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          activeCharCategory = btn.dataset.category || 'all';

          const filtered = activeCharCategory === 'all'
            ? NOVEL_INFO.characters
            : NOVEL_INFO.characters.filter(c => {
                if (activeCharCategory === 'main') return c.role === 'Tokoh Utama';
                if (activeCharCategory === 'support') return c.role === 'Tokoh Pendukung' || c.role === 'Sahabat Dekat' || c.role === 'Kucing Kafe';
                if (activeCharCategory === 'family') return c.role === 'Keluarga';
                return true;
              });

          renderCharacters(filtered);
        });
      });
    } else {
      // Di Beranda (Home): Fokuskan hanya pada 2 Tokoh Utama (Rei & Arletta) agar ringkas & elegan
      const mainCharacters = NOVEL_INFO.characters.filter(c => c.role === 'Tokoh Utama');
      renderCharacters(mainCharacters.length > 0 ? mainCharacters : NOVEL_INFO.characters.slice(0, 2));
    }
  }

  function renderCharacters(characters) {
    if (!els.charGrid) return;

    const isHomeSpotlight = !els.charTabs;

    els.charGrid.innerHTML = characters.map(c => {
      // Photo support: If image file exists, it displays; otherwise onerror triggers graceful fallback to initial letter
      const avatarHtml = `
        <div class="char-avatar-wrapper">
          <img src="${c.image || ''}" alt="${c.name}" class="char-avatar-img"
               onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
          <div class="char-avatar-fallback" style="background: ${c.color || 'var(--coffee-700)'};">
            ${c.initial || c.name[0]}
          </div>
        </div>
      `;

      return `
        <div class="character-card">
          <div class="char-top-meta">
            ${avatarHtml}
            <div class="char-heading">
              <span class="char-role-badge">${c.role}</span>
              <h3>${c.name}</h3>
              <div class="char-subinfo">${c.age} · ${c.profession}</div>
            </div>
          </div>

          <div class="char-quote-bubble">
            <p>"${c.quote}"</p>
          </div>

          <p class="char-bio-text">${c.bio}</p>

          <div class="char-tags-wrap">
            ${(c.tags || []).map(tag => `<span class="char-tag-pill">${tag}</span>`).join('')}
          </div>

          ${isHomeSpotlight ? `
          <a href="karakter.html" class="char-card-cta" style="margin-top: 1.5rem; text-decoration: none;">
            <span>Profil Lengkap ${c.name}</span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="7" y1="17" x2="17" y2="7"></line>
              <polyline points="7 7 17 7 17 17"></polyline>
            </svg>
          </a>
          ` : ''}
        </div>
      `;
    }).join('');
  }

  // --- Chapter Teaser Showcase (Home Page) ---
  function initChapterDirectory() {
    if (typeof NOVEL_CHAPTERS === 'undefined') return;

    renderTeaserChapters();

    setTimeout(() => {
      if (els.progressFill && NOVEL_INFO) {
        els.progressFill.style.width = `${NOVEL_INFO.completionPercent}%`;
      }
    }, 400);
  }

  function renderTeaserChapters() {
    if (!els.chaptersContainer || typeof NOVEL_CHAPTERS === 'undefined') return;

    const readList = JSON.parse(localStorage.getItem('ak_read_chapters') || '[]');
    // Tampilkan cuplikan 3 bab pembuka pertama di Beranda sebagai teaser
    const teaserChapters = NOVEL_CHAPTERS.slice(0, 3);

    els.chaptersContainer.innerHTML = teaserChapters.map(ch => {
      const isRead = readList.includes(ch.num);
      return `
        <article class="teaser-card ${isRead ? 'read' : ''}">
          <div class="teaser-card-header">
            <span class="teaser-num-badge">Teaser Bab ${String(ch.num).padStart(2, '0')}</span>
            <span class="teaser-pov-badge">POV: ${ch.pov || 'Rei'}</span>
          </div>

          <h3 class="teaser-card-title">${ch.title}</h3>

          <div class="teaser-card-meta">
            <span>${ch.pages || 7} Halaman</span>
            <span>·</span>
            <span>~${ch.readTime || 8} Menit Baca</span>
            ${isRead ? '<span class="teaser-read-status"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> Selesai Dibaca</span>' : ''}
          </div>

          <p class="teaser-card-synopsis">${ch.synopsis}</p>

          <div class="teaser-card-footer">
            <a href="baca.html?bab=${ch.num}" class="btn-read-teaser">
              <span>Baca Cuplikan</span>
              <span>→</span>
            </a>
            <a href="pdf-viewer.html?bab=${ch.num}" class="btn-pdf-chapter" title="Buka format PDF Bab ${ch.num}">
              <span>PDF</span>
            </a>
          </div>
        </article>
      `;
    }).join('');
  }

  // --- Reader Guestbook / Notes ---
  function initGuestbook() {
    const defaultNotes = [
      {
        name: "Nadia Larasati",
        time: "Kemarin",
        text: "Nuansa Cikini di novel ini sangat hidup. Rasanya ingin memesan latte hangat di Bakoel Koffie sambil mendengarkan gerimis. Sudut pandang Rei saat gugup menyiapkan kemeja terasa sangat tulus."
      },
      {
        name: "Bagas Pratama",
        time: "3 hari lalu",
        text: "Slow-burn yang sangat elegan. Tidak terburu-buru, setiap adegan diberi ruang untuk bernapas. Bab 10 di apartemen itu hangat sekali tanpa terasa berlebihan. Salut untuk Mas Farel."
      },
      {
        name: "Citra Dewi",
        time: "5 hari lalu",
        text: "Saat Bab 15 ketika Arletta cemburu karena Winda memegang lengan Rei, saya tersenyum sendiri. Akhirnya gengsinya luntur juga. Menantikan kelanjutan Bab 18 rilis."
      }
    ];

    const savedNotes = JSON.parse(localStorage.getItem('ak_user_notes') || '[]');
    const allNotes = [...savedNotes, ...defaultNotes];

    renderGuestbookNotes(allNotes);

    const prevBtn = document.getElementById('carouselPrevBtn');
    const nextBtn = document.getElementById('carouselNextBtn');

    if (prevBtn && els.guestbookGrid) {
      prevBtn.addEventListener('click', () => {
        const card = els.guestbookGrid.querySelector('.review-card');
        const scrollAmount = card ? card.offsetWidth + 24 : 360;
        els.guestbookGrid.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
      });
    }

    if (nextBtn && els.guestbookGrid) {
      nextBtn.addEventListener('click', () => {
        const card = els.guestbookGrid.querySelector('.review-card');
        const scrollAmount = card ? card.offsetWidth + 24 : 360;
        els.guestbookGrid.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      });
    }

    if (els.guestbookGrid) {
      els.guestbookGrid.addEventListener('scroll', () => {
        updateCarouselDots();
      });
    }

    if (els.noteForm) {
      els.noteForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameInput = document.getElementById('noteName');
        const textInput = document.getElementById('noteText');

        if (!nameInput.value.trim() || !textInput.value.trim()) return;

        const newNote = {
          name: nameInput.value.trim(),
          time: "Baru saja",
          text: textInput.value.trim()
        };

        savedNotes.unshift(newNote);
        localStorage.setItem('ak_user_notes', JSON.stringify(savedNotes));

        renderGuestbookNotes([newNote, ...allNotes]);

        nameInput.value = '';
        textInput.value = '';
        showToast('Kesan berhasil dikirimkan. Terima kasih.');
      });
    }
  }

  function renderGuestbookNotes(notes) {
    if (!els.guestbookGrid) return;

    els.guestbookGrid.innerHTML = notes.map(note => `
      <div class="review-card">
        <p>"${note.text}"</p>
        <div class="reviewer-meta">
          <div class="reviewer-avatar">${(note.name || 'P')[0].toUpperCase()}</div>
          <div>
            <div class="reviewer-name">${note.name}</div>
            <div class="reviewer-time">${note.time}</div>
          </div>
        </div>
      </div>
    `).join('');

    renderCarouselDots(notes.length);
  }

  function renderCarouselDots(count) {
    const wrap = document.getElementById('carouselIndicators');
    if (!wrap) return;
    const maxDots = Math.min(count, 6);
    wrap.innerHTML = Array.from({ length: maxDots }).map((_, i) => `
      <span class="carousel-dot ${i === 0 ? 'active' : ''}" data-index="${i}"></span>
    `).join('');

    wrap.querySelectorAll('.carousel-dot').forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        if (!els.guestbookGrid) return;
        const card = els.guestbookGrid.querySelector('.review-card');
        const scrollAmount = card ? card.offsetWidth + 24 : 360;
        els.guestbookGrid.scrollTo({ left: idx * scrollAmount, behavior: 'smooth' });
      });
    });
  }

  function updateCarouselDots() {
    if (!els.guestbookGrid) return;
    const wrap = document.getElementById('carouselIndicators');
    if (!wrap) return;
    const card = els.guestbookGrid.querySelector('.review-card');
    const cardWidth = card ? card.offsetWidth + 24 : 360;
    const dots = wrap.querySelectorAll('.carousel-dot');
    if (dots.length === 0) return;
    const activeIndex = Math.min(Math.round(els.guestbookGrid.scrollLeft / cardWidth), dots.length - 1);
    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === activeIndex);
    });
  }

  // --- Toast Notification Helper ---
  function showToast(msg) {
    let toast = document.getElementById('homeToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'homeToast';
      toast.className = 'toast-msg';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(els.toastTimeout);
    els.toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 2400);
  }

})();
