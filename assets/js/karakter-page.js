// ==========================================================================
// AROMA KOPI, RASA KENANGAN, DEDICATED CHARACTER PAGE SCRIPT
// Features: Dynamic Filter Tabs, Slide-Out Sub-Kotak Drawer,
// Bento Sub-Photos Collage (1-4), Lightbox Zoom, and Responsive Controls.
// ==========================================================================

(function() {
  'use strict';

  let activeCategory = 'all';
  let currentCharacterIndex = 0;
  let activeCharactersList = [];

  window.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initNavbarScroll();
    initMobileDrawer();
    initResumeBanner();
    initCharacterTabs();
    initCharacterDrawer();
    initPhotoLightbox();
    renderCharactersList();
  });

  const SVG_SUN = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`;
  const SVG_MOON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;

  function initTheme() {
    const saved = localStorage.getItem('ak_theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const btn = document.getElementById('themeToggleBtn');

    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.setAttribute('data-theme', 'dark');
      document.body.classList.add('dark-mode');
      if (btn) btn.innerHTML = SVG_SUN;
    } else {
      document.documentElement.removeAttribute('data-theme');
      document.body.classList.remove('dark-mode');
      if (btn) btn.innerHTML = SVG_MOON;
    }

    if (btn) {
      btn.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        if (isDark) {
          document.documentElement.removeAttribute('data-theme');
          document.body.classList.remove('dark-mode');
          localStorage.setItem('ak_theme', 'light');
          btn.innerHTML = SVG_MOON;
          showToast('Mode Terang diaktifkan');
        } else {
          document.documentElement.setAttribute('data-theme', 'dark');
          document.body.classList.add('dark-mode');
          localStorage.setItem('ak_theme', 'dark');
          btn.innerHTML = SVG_SUN;
          showToast('Mode Gelap diaktifkan');
        }
      });
    }
  }

  function initNavbarScroll() {
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
      if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 40);
    });
  }

  function initMobileDrawer() {
    const openBtn = document.getElementById('mobileMenuBtn');
    const closeBtn = document.getElementById('closeMobileMenuBtn');
    const drawer = document.getElementById('mobileDrawer');

    if (openBtn && drawer) openBtn.addEventListener('click', () => drawer.classList.add('open'));
    if (closeBtn && drawer) closeBtn.addEventListener('click', () => drawer.classList.remove('open'));
    if (drawer) {
      drawer.addEventListener('click', (e) => {
        if (e.target === drawer) drawer.classList.remove('open');
      });
    }
  }

  function initResumeBanner() {
    if (sessionStorage.getItem('ak_dismiss_resume') === '1') return;
    const lastChapterNum = parseInt(localStorage.getItem('ak_last_chapter'));
    if (!lastChapterNum || isNaN(lastChapterNum) || typeof NOVEL_CHAPTERS === 'undefined') return;

    const chapter = NOVEL_CHAPTERS.find(c => c.num === lastChapterNum);
    if (!chapter || !chapter.available) return;

    const banner = document.getElementById('resumeBanner');
    const title = document.getElementById('resumeTextTitle');
    const btn = document.getElementById('btnResumeReading');
    const btnDismiss = document.getElementById('btnDismissResume');

    if (banner && title && btn) {
      title.textContent = `Lanjutkan Membaca: Bab ${chapter.num}, ${chapter.title}`;
      btn.href = `baca.html?bab=${chapter.num}`;
      banner.classList.add('active');
    }

    if (btnDismiss && banner) {
      btnDismiss.addEventListener('click', () => {
        banner.classList.remove('active');
        sessionStorage.setItem('ak_dismiss_resume', '1');
      });
    }
  }

  function initCharacterTabs() {
    const tabs = document.querySelectorAll('.char-tab-btn');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        activeCategory = tab.dataset.category || 'all';
        renderCharactersList();
      });
    });
  }

  function getFilteredCharacters() {
    if (typeof NOVEL_INFO === 'undefined' || !NOVEL_INFO.characters) return [];
    if (activeCategory === 'all') return NOVEL_INFO.characters;
    return NOVEL_INFO.characters.filter(c => {
      if (activeCategory === 'main') return c.role === 'Tokoh Utama';
      if (activeCategory === 'support') return c.role === 'Tokoh Pendukung' || c.role === 'Sahabat Dekat' || c.role === 'Kucing Kafe';
      if (activeCategory === 'family') return c.role === 'Keluarga';
      return true;
    });
  }

  function renderCharactersList() {
    const grid = document.getElementById('charGrid');
    if (!grid) return;

    activeCharactersList = getFilteredCharacters();

    grid.innerHTML = activeCharactersList.map(c => `
      <div class="character-card" data-char-id="${c.id}" tabindex="0" role="button" aria-label="Buka profil dan galeri ${c.name}">
        <div class="char-top-meta">
          <div class="char-avatar-wrapper" style="border-color: ${c.color || 'var(--border-gold)'};">
            <img src="${c.image || ''}" alt="${c.name}" class="char-avatar-img" style="display:none;"
                 onload="this.style.display='block'; this.nextElementSibling.style.display='none';"
                 onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
            <div class="char-avatar-fallback" style="background: ${c.color || 'var(--coffee-700)'}; display:flex;">
              ${c.initial || c.name[0]}
            </div>
          </div>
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

        <div class="char-card-cta">
          <span>Lihat Rincian & Galeri</span>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <line x1="7" y1="17" x2="17" y2="7"></line>
            <polyline points="7 7 17 7 17 17"></polyline>
          </svg>
        </div>
      </div>
    `).join('');

    // Attach click events
    grid.querySelectorAll('.character-card').forEach(card => {
      const openDrawer = () => {
        const id = card.dataset.charId;
        openCharacterDrawer(id);
      };

      card.addEventListener('click', openDrawer);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openDrawer();
        }
      });
    });
  }

  // ==========================================================================
  // CHARACTER SUB-KOTAK DRAWER LOGIC
  // ==========================================================================
  const drawer = document.getElementById('charDrawer');
  const backdrop = document.getElementById('charBackdrop');
  const closeBtn = document.getElementById('drawerCloseBtn');
  const prevBtn = document.getElementById('drawerPrevBtn');
  const nextBtn = document.getElementById('drawerNextBtn');

  function initCharacterDrawer() {
    if (closeBtn) closeBtn.addEventListener('click', closeCharacterDrawer);
    if (backdrop) backdrop.addEventListener('click', closeCharacterDrawer);

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (activeCharactersList.length === 0) return;
        currentCharacterIndex = (currentCharacterIndex - 1 + activeCharactersList.length) % activeCharactersList.length;
        populateDrawer(activeCharactersList[currentCharacterIndex]);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (activeCharactersList.length === 0) return;
        currentCharacterIndex = (currentCharacterIndex + 1) % activeCharactersList.length;
        populateDrawer(activeCharactersList[currentCharacterIndex]);
      });
    }

    // Global keyboard listener
    window.addEventListener('keydown', (e) => {
      if (!drawer || !drawer.classList.contains('active')) return;

      if (e.key === 'Escape') {
        const lightbox = document.getElementById('charLightbox');
        if (lightbox && lightbox.classList.contains('active')) {
          closePhotoLightbox();
        } else {
          closeCharacterDrawer();
        }
      } else if (e.key === 'ArrowLeft') {
        if (prevBtn) prevBtn.click();
      } else if (e.key === 'ArrowRight') {
        if (nextBtn) nextBtn.click();
      }
    });
  }

  function openCharacterDrawer(charId) {
    if (!drawer || !backdrop || typeof NOVEL_INFO === 'undefined') return;

    activeCharactersList = getFilteredCharacters();
    if (activeCharactersList.length === 0) activeCharactersList = NOVEL_INFO.characters;

    const idx = activeCharactersList.findIndex(c => c.id === charId);
    if (idx === -1) return;

    currentCharacterIndex = idx;
    populateDrawer(activeCharactersList[currentCharacterIndex]);

    drawer.classList.add('active');
    backdrop.classList.add('active');
    drawer.setAttribute('aria-hidden', 'false');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-locked');
  }

  function closeCharacterDrawer() {
    if (!drawer || !backdrop) return;
    drawer.classList.remove('active');
    backdrop.classList.remove('active');
    drawer.setAttribute('aria-hidden', 'true');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('drawer-locked');
  }

  function populateDrawer(char) {
    if (!char) return;

    // Header Meta
    const roleBadge = document.getElementById('drawerRoleBadge');
    const orderBadge = document.getElementById('drawerOrderBadge');
    if (roleBadge) roleBadge.textContent = char.role || 'Tokoh Novel';
    if (orderBadge) orderBadge.textContent = `${currentCharacterIndex + 1} dari ${activeCharactersList.length}`;

    // Hero Circular Main Photo
    const avatarImg = document.getElementById('drawerAvatarImg');
    const avatarFallback = document.getElementById('drawerAvatarFallback');
    const charName = document.getElementById('drawerCharName');
    const charSub = document.getElementById('drawerCharSubtitle');

    if (avatarImg && avatarFallback) {
      avatarImg.style.display = 'none';
      avatarFallback.style.display = 'flex';
      avatarImg.src = char.image || '';
      avatarImg.alt = `Foto Profil Utama ${char.name}`;
      avatarFallback.textContent = char.initial || char.name[0];
      avatarFallback.style.background = char.color || 'var(--coffee-700)';
    }

    if (charName) charName.textContent = char.name;
    if (charSub) charSub.textContent = `${char.age} · ${char.profession}`;

    // Bento Sub-Photos Collage (1, 2, 3, 4)
    renderDrawerCollage(char);

    // TTL & Key Chips
    const ttlEl = document.getElementById('drawerTTL');
    const favDrinkEl = document.getElementById('drawerFavDrink');
    const personalityEl = document.getElementById('drawerPersonality');

    if (ttlEl) ttlEl.textContent = char.birthPlaceDate || 'Jakarta, 2000-an';
    if (favDrinkEl) favDrinkEl.textContent = char.favoriteCoffee || 'Kopi Khas Bakoel Koffie';
    if (personalityEl) personalityEl.textContent = char.personality || '-';

    // Biodata Box
    const quoteEl = document.getElementById('drawerQuote');
    const bioEl = document.getElementById('drawerFullBio');

    if (quoteEl) quoteEl.textContent = `"${char.quote}"`;
    if (bioEl) bioEl.textContent = char.extendedBio || char.bio;

    // Tags
    const tagsWrap = document.getElementById('drawerTagsWrap');
    if (tagsWrap) {
      tagsWrap.innerHTML = (char.tags || []).map(t => `<span class="char-tag-pill">${t}</span>`).join('');
    }
  }

  function renderDrawerCollage(char) {
    const grid = document.getElementById('drawerCollageGrid');
    if (!grid) return;

    const subPhotos = char.subPhotos || [
      `assets/images/characters/${char.id}-1.jpg`,
      `assets/images/characters/${char.id}-2.jpg`,
      `assets/images/characters/${char.id}-3.jpg`,
      `assets/images/characters/${char.id}-4.jpg`
    ];

    const labels = [
      'SubFoto 1 (Utama)',
      'SubFoto 2 (Potret)',
      'SubFoto 3 (Momen)',
      'SubFoto 4 (Detail)'
    ];

    grid.innerHTML = subPhotos.slice(0, 4).map((url, i) => {
      const num = i + 1;
      return `
        <div class="collage-item collage-item-${num}" data-photo-url="${url}" data-photo-num="${num}" data-char-name="${char.name}" tabindex="0" role="button" aria-label="Lihat SubFoto ${num} ${char.name}">
          <img src="${url}" alt="Sub-Foto ${num} ${char.name}" class="collage-img" style="display:none;"
               onload="this.style.display='block'; this.nextElementSibling.style.display='none';"
               onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
          <div class="collage-placeholder" style="display:flex;">
            <div class="collage-num-badge" style="background:${char.color || 'var(--coffee-700)'};">${num}</div>
            <span class="collage-ph-label">${labels[i]}</span>
          </div>
          <div class="collage-zoom-hint">
            <span>Perbesar 🔍</span>
          </div>
        </div>
      `;
    }).join('');

    // Attach click events for lightbox zoom
    grid.querySelectorAll('.collage-item').forEach(item => {
      item.addEventListener('click', () => {
        const url = item.dataset.photoUrl;
        const num = item.dataset.photoNum;
        const name = item.dataset.charName;
        openPhotoLightbox(url, num, name);
      });
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          item.click();
        }
      });
    });
  }

  // ==========================================================================
  // PHOTO LIGHTBOX ZOOM MODAL
  // ==========================================================================
  const lightbox = document.getElementById('charLightbox');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxPh = document.getElementById('lightboxPlaceholder');
  const lightboxBadge = document.getElementById('lightboxPhBadge');
  const lightboxPhText = document.getElementById('lightboxPhText');
  const lightboxCaption = document.getElementById('lightboxCaption');

  function initPhotoLightbox() {
    if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closePhotoLightbox);
    if (lightbox) {
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closePhotoLightbox();
      });
    }
  }

  function openPhotoLightbox(url, num, charName) {
    if (!lightbox) return;

    if (lightboxImg && lightboxPh) {
      lightboxImg.style.display = 'none';
      lightboxPh.style.display = 'flex';
      lightboxImg.src = url;
      lightboxImg.alt = `Sub-Foto ${num} ${charName}`;
    }

    if (lightboxBadge) lightboxBadge.textContent = `Sub-Foto ${num} · ${charName}`;
    if (lightboxPhText) {
      lightboxPhText.textContent = `File "${url}" belum ada di folder aset. Begitu file foto kamu letakkan di folder assets/images/characters/, foto akan langsung tampil di sini.`;
    }
    if (lightboxCaption) {
      lightboxCaption.textContent = `Sub-Foto ${num} · Galeri Tokoh ${charName}`;
    }

    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
  }

  function closePhotoLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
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