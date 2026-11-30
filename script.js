/* ==========================================================================
   ونش إسلام للإنقاذ — Interactive Behavior (Vanilla JS)
   ========================================================================== */
(function () {
  'use strict';

  const WHATSAPP_NUMBER = '201037426603';

  // 1. Sticky Header Scroll Shadow
  const header = document.getElementById('site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 2. Mobile Navigation Drawer
  const menuToggle = document.getElementById('menu-toggle');
  const mainNav = document.getElementById('main-nav');
  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 3. Area Coverage Filter & Highlight
  const areaTabs = document.querySelectorAll('.area-tab');
  const areaCards = document.querySelectorAll('.area-card');

  function selectArea(areaKey) {
    areaTabs.forEach((tab) => {
      const active = tab.dataset.areaFilter === areaKey;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    areaCards.forEach((card) => {
      const isMatch = areaKey === 'all' || card.dataset.area === areaKey;
      card.style.display = isMatch ? 'flex' : 'none';
      card.classList.toggle('is-highlighted', areaKey !== 'all' && card.dataset.area === areaKey);
    });
  }

  areaTabs.forEach((tab) => {
    tab.addEventListener('click', () => selectArea(tab.dataset.areaFilter));
  });

  // Hero city chips jump straight to the matching city & highlight it
  document.querySelectorAll('[data-city-jump]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const city = chip.dataset.cityJump;
      selectArea(city);
    });
  });

  // 4. Gallery Category Filters + Lightbox
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));

      galleryItems.forEach((item) => {
        const show = filter === 'all' || item.dataset.category === filter;
        item.classList.toggle('is-hidden', !show);
      });
    });
  });

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let visibleItems = [];
  let currentIndex = 0;

  function showLightboxAt(index) {
    if (!visibleItems.length) return;
    currentIndex = (index + visibleItems.length) % visibleItems.length;
    const item = visibleItems[currentIndex];
    const img = item.querySelector('img');
    const title = item.querySelector('.gallery-item__title');
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = title ? title.textContent : img.alt;
  }

  function openLightbox(item) {
    visibleItems = galleryItems.filter((el) => !el.classList.contains('is-hidden'));
    const idx = visibleItems.indexOf(item);
    showLightboxAt(idx >= 0 ? idx : 0);
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  galleryItems.forEach((item) => {
    item.addEventListener('click', () => openLightbox(item));
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(item);
      }
    });
  });

  if (lightbox) {
    lightboxClose.addEventListener('click', closeLightbox);
    lightboxPrev.addEventListener('click', () => showLightboxAt(currentIndex - 1));
    lightboxNext.addEventListener('click', () => showLightboxAt(currentIndex + 1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') showLightboxAt(currentIndex - 1);
      if (e.key === 'ArrowLeft') showLightboxAt(currentIndex + 1);
    });
  }

  // 5. Instant WhatsApp Dispatch Form + GPS Geolocation
  const dispatchForm = document.getElementById('dispatch-form');
  const gpsBtn = document.getElementById('gps-btn');
  const gpsStatus = document.getElementById('gps-status');
  let gpsLink = '';

  if (gpsBtn && gpsStatus) {
    gpsBtn.addEventListener('click', () => {
      if (!navigator.geolocation) {
        gpsStatus.textContent = 'المتصفح لا يدعم تحديد الموقع تلقائيًا — يمكنك إرسال الموقع داخل واتساب.';
        return;
      }
      gpsStatus.textContent = 'جارٍ تحديد موقعك بدقة...';
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude.toFixed(6);
          const lng = pos.coords.longitude.toFixed(6);
          gpsLink = `https://maps.google.com/?q=${lat},${lng}`;
          gpsStatus.textContent = 'تم تحديد موقعك بنجاح وسيتم إرفاقه في رسالة واتساب.';
          gpsStatus.classList.add('is-ready');
        },
        () => {
          gpsStatus.textContent = 'تعذّر قراءة الموقع — يمكنك إرسال Location مباشرة داخل محادثة واتساب.';
          gpsStatus.classList.remove('is-ready');
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });
  }

  if (dispatchForm) {
    dispatchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const area = document.getElementById('req-area').value;
      const vehicle = document.getElementById('req-vehicle').value;
      const issue = document.getElementById('req-issue').value;
      const destination = document.getElementById('req-destination').value.trim();

      const lines = [
        'السلام عليكم، أطلب ونش إسلام للإنقاذ:',
        `• المنطقة: ${area}`,
        `• نوع المركبة: ${vehicle}`,
        `• الخدمة المطلوبة: ${issue}`,
      ];
      if (destination) lines.push(`• الوجهة: ${destination}`);
      if (gpsLink) lines.push(`• موقعي على الخريطة: ${gpsLink}`);

      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  // 6. FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const btn = item.querySelector('.faq-item__btn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        const otherBtn = other.querySelector('.faq-item__btn');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
})();
