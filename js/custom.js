/* ==========================================================================
   Circle Navigation Insurance — Custom Scripts
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  if (typeof AOS !== 'undefined') {
    AOS.init({ duration: 700, once: true });
  }

  // 1. Фиксация фона шапки и подсветка активного раздела при прокрутке
  const header = document.querySelector('.site-header');
  const isDetailPage = document.body.classList.contains('service-detail-page');
  const topNavLinks = document.querySelectorAll('.site-menu > li > a[href*="#"]');
  const trackedSections = ['about', 'services', 'advantages', 'contacts']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const updateActiveNav = () => {
    if (isDetailPage || trackedSections.length === 0) return;
    const sorted = [...trackedSections].sort((a, b) => a.offsetTop - b.offsetTop);
    const scrollPos = window.scrollY + 200;
    let currentId = '';

    sorted.forEach((sec) => {
      if (scrollPos >= sec.offsetTop) {
        currentId = sec.id;
      }
    });

    topNavLinks.forEach((link) => {
      const hash = link.getAttribute('href').split('#')[1];
      if (!hash) return;
      if (currentId && hash === currentId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  };

  const handleScroll = () => {
    if (!header) return;
    if (isDetailPage || window.scrollY > 30) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    updateActiveNav();
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // 2. Мобильное меню + Выпадающее мега-меню Services в шапке
  const burgerBtn = document.getElementById('burgerBtn');
  const siteMenu = document.getElementById('siteMenu');
  const servicesDropdownItem = document.getElementById('servicesDropdownItem');
  const servicesDropdownTrigger = document.getElementById('servicesDropdownTrigger');
  const servicesMegaMenu = document.getElementById('servicesMegaMenu');

  const setServicesDropdownOpen = (open) => {
    if (!servicesDropdownItem || !servicesDropdownTrigger) return;
    servicesDropdownItem.classList.toggle('is-open', open);
    servicesDropdownTrigger.setAttribute('aria-expanded', open ? 'true' : 'false');
  };

  if (servicesDropdownItem && servicesDropdownTrigger && servicesMegaMenu) {
    let closeTimer = null;

    servicesDropdownItem.addEventListener('mouseenter', () => {
      if (window.innerWidth >= 992) {
        if (closeTimer) clearTimeout(closeTimer);
        setServicesDropdownOpen(true);
      }
    });

    servicesDropdownItem.addEventListener('mouseleave', () => {
      if (window.innerWidth >= 992) {
        closeTimer = setTimeout(() => setServicesDropdownOpen(false), 120);
      }
    });

    servicesDropdownTrigger.addEventListener('click', (e) => {
      // На мобильных/планшетах или тач-экранах первый клик раскрывает/закрывает подменю;
      // На десктопе клик также переключает фиксацию меню, чтобы удобно работать мышью и с клавиатуры
      e.preventDefault();
      e.stopPropagation();
      const nextState = !servicesDropdownItem.classList.contains('is-open');
      setServicesDropdownOpen(nextState);
    });

    // Закрытие мега-меню при выборе любого пункта внутри него
    servicesMegaMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        setServicesDropdownOpen(false);
        if (siteMenu) siteMenu.classList.remove('open');
      });
    });

    document.addEventListener('click', (e) => {
      if (servicesDropdownItem.classList.contains('is-open') && !servicesDropdownItem.contains(e.target)) {
        setServicesDropdownOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && servicesDropdownItem.classList.contains('is-open')) {
        setServicesDropdownOpen(false);
        servicesDropdownTrigger.focus();
      }
    });
  }

  if (burgerBtn && siteMenu) {
    burgerBtn.addEventListener('click', () => {
      const willOpen = !siteMenu.classList.contains('open');
      siteMenu.classList.toggle('open', willOpen);
      if (!willOpen) setServicesDropdownOpen(false);
    });

    siteMenu.querySelectorAll(':scope > li:not(.nav-item-dropdown) > a').forEach((link) => {
      link.addEventListener('click', () => {
        siteMenu.classList.remove('open');
        setServicesDropdownOpen(false);
      });
    });
  }

  // 3. Подсветка целевого блока (#surveying / #correspondent / #advisory) на странице Auxiliary Services
  const highlightAuxAnchor = () => {
    const hash = window.location.hash.replace('#', '');
    if (!['surveying', 'correspondent', 'advisory'].includes(hash)) return;
    document.querySelectorAll('.aux-service-block').forEach((el) => {
      el.classList.toggle('is-targeted', el.id === hash);
    });
  };
  highlightAuxAnchor();
  window.addEventListener('hashchange', highlightAuxAnchor);

  // 4. Интерактивные модальные окна и редиректы для всех функциональных кнопок сайта
  //    (Submit Application, Report a Claim, Verification Portal, Contacts fallback)
  const modalBackdrop = document.getElementById('cnModalBackdrop');
  const modalMap = {
    application: document.getElementById('cnModal-application'),
    claim: document.getElementById('cnModal-claim'),
    verification: document.getElementById('cnModal-verification')
  };

  // Автоматическое определение текущего сервиса по URL страницы для предвыбора в форме заявки
  const pageServiceMap = {
    'hull-and-machinery.html': 'Hull & Machinery (H&M)',
    'protection-and-indemnity.html': 'Protection & Indemnity (P&I)',
    'marine-cargo-insurance.html': 'Marine Cargo Insurance',
    'freight-insurance.html': 'Freight Insurance',
    'charterers-liability.html': "Charterers' Liability",
    'loss-of-hire.html': 'Loss of Hire / Delay in Start-up',
    'freight-forwarders-nvocc.html': 'Freight Forwarders / NVOCC / Logistics Liability',
    'auxiliary-services.html': 'Auxiliary Services'
  };

  // Временно отключено: для возврата модальных окон удалите return ниже
  const MODALS_DISABLED = true;

  const openModal = (type) => {
    if (MODALS_DISABLED) return;
    if (!modalBackdrop || !modalMap[type]) return;
    setServicesDropdownOpen(false);
    if (siteMenu) siteMenu.classList.remove('open');

    Object.entries(modalMap).forEach(([key, dialog]) => {
      if (!dialog) return;
      if (key === type) {
        dialog.removeAttribute('hidden');
      } else {
        dialog.setAttribute('hidden', '');
      }
    });

    // Предзаполнение линии страхования, если заявка открыта со страницы конкретного сервиса
    if (type === 'application') {
      const currentFile = window.location.pathname.split('/').pop();
      const matchedLine = pageServiceMap[currentFile];
      const selectEl = document.getElementById('appLine');
      if (matchedLine && selectEl) {
        selectEl.value = matchedLine;
      }
    }

    modalBackdrop.classList.add('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    const firstInput = modalMap[type].querySelector('input, select, textarea');
    if (firstInput) {
      setTimeout(() => firstInput.focus(), 80);
    }
  };

  const closeModal = () => {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  if (modalBackdrop) {
    // Кнопки с data-modal-open="..." или href="#application" / "#claim" / "#verification"
    document.querySelectorAll('a, button').forEach((el) => {
      const explicitModal = el.getAttribute('data-modal-open');
      const href = el.getAttribute('href') || '';

      if (explicitModal && modalMap[explicitModal]) {
        el.addEventListener('click', (e) => {
          e.preventDefault();
          openModal(explicitModal);
        });
        return;
      }

      if (href === '#application') {
        el.addEventListener('click', (e) => {
          e.preventDefault();
          openModal('application');
        });
      } else if (href === '#claim') {
        el.addEventListener('click', (e) => {
          e.preventDefault();
          openModal('claim');
        });
      } else if (href === '#verification') {
        el.addEventListener('click', (e) => {
          e.preventDefault();
          openModal('verification');
        });
      } else if (href === '#contacts' || href === 'index.html#contacts') {
        // Пока отдельный блок Contacts не добавлен на главную, гасим пустой переход
        el.addEventListener('click', (e) => {
          const contactsSec = document.getElementById('contacts');
          if (!contactsSec) {
            e.preventDefault();
          }
        });
      }
    });

    // Закрытие модального окна по крестику, клику по фону и клавише Escape
    modalBackdrop.querySelectorAll('[data-modal-close]').forEach((btn) => {
      btn.addEventListener('click', closeModal);
    });

    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalBackdrop.classList.contains('is-open')) {
        closeModal();
      }
    });

    // Обработка отправки всех 3 форм с понятным подтверждением и номером обращения
    document.querySelectorAll('[data-cn-form]').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const formType = form.getAttribute('data-cn-form');
        const feedback = form.querySelector('.cn-form-feedback');
        if (!feedback) return;

        const refCode = Math.floor(100000 + Math.random() * 900000);
        if (formType === 'application') {
          const line = form.querySelector('[name="service_line"]')?.value || 'Marine Coverage';
          feedback.innerHTML = `<strong>Application Received (Ref #CN-${refCode}):</strong> Thank you. Your request for <em>${line}</em> has been forwarded to our underwriting desk.`;
        } else if (formType === 'claim') {
          feedback.innerHTML = `<strong>Emergency Claim Logged (Ref #CLM-${refCode}):</strong> Duty claims specialist notified. A surveyor / correspondent coordinator will contact you shortly.`;
        } else if (formType === 'verification') {
          const certVal = (form.querySelector('[name="cert_no"]')?.value || '').trim().toUpperCase();
          feedback.innerHTML = `<strong>Verification Request (#${certVal || 'CERT'}):</strong> Automated registry check recorded. For official stamped confirmation, our underwriting desk verifies certificates within minutes.`;
        }

        feedback.removeAttribute('hidden');
        form.reset();
      });
    });

    // Если пользователь перешёл по прямой ссылке с хэшем (#application, #claim, #verification)
    const initHash = window.location.hash.replace('#', '');
    if (modalMap[initHash]) {
      openModal(initHash);
    }
  }

  // 5. Компактное выравнивание одинаковой высоты всех 16 строк в разделе WHY CIRCLENAVIGATION
  const equalizePillarRows = () => {
    const rows = document.querySelectorAll('.adv-pillar-row');
    if (rows.length === 0) return;

    rows.forEach((row) => {
      row.style.height = 'auto';
    });

    if (window.innerWidth >= 768) {
      let maxH = 0;
      rows.forEach((row) => {
        const h = row.offsetHeight;
        if (h > maxH) maxH = h;
      });
      if (maxH > 0) {
        rows.forEach((row) => {
          row.style.height = `${maxH}px`;
        });
      }
    }
  };

  equalizePillarRows();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(equalizePillarRows);
  }
  window.addEventListener('resize', equalizePillarRows, { passive: true });

  // 6. Компактная плашка выбора из 8 цветовых гамм (6 тёмных + 2 светлые)
  const validThemes = [
    'navy', 'graphite', 'emerald', 'petrol', 'espresso', 'bordeaux',
    'arctic', 'sand'
  ];
  const themeSwitcher = document.getElementById('themeSwitcher');
  const themeTriggerBtn = document.getElementById('themeSwitcherBtn');
  const themeTriggerLabel = document.getElementById('themeTriggerLabel');
  const themeOptionBtns = document.querySelectorAll('.theme-option-btn');

  if (themeSwitcher && themeTriggerBtn && themeOptionBtns.length > 0) {
    const setPopoverOpen = (open) => {
      themeSwitcher.classList.toggle('is-open', open);
      themeTriggerBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };

    const applyColorTheme = (themeId, persist = true) => {
      const target = validThemes.includes(themeId) ? themeId : 'navy';
      document.documentElement.setAttribute('data-theme', target);

      themeOptionBtns.forEach((btn) => {
        const isCurrent = btn.dataset.themeChoice === target;
        btn.classList.toggle('active', isCurrent);
        btn.setAttribute('aria-checked', isCurrent ? 'true' : 'false');
        if (isCurrent && themeTriggerLabel && btn.dataset.themeShort) {
          themeTriggerLabel.textContent = btn.dataset.themeShort;
        }
      });

      if (persist) {
        try {
          localStorage.setItem('cn_color_theme', target);
        } catch (e) {}
      }
    };

    let initialTheme = document.documentElement.getAttribute('data-theme') || 'navy';
    try {
      const stored = localStorage.getItem('cn_color_theme');
      if (stored && validThemes.includes(stored)) {
        initialTheme = stored;
      }
    } catch (e) {}
    applyColorTheme(initialTheme, false);

    themeTriggerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setPopoverOpen(!themeSwitcher.classList.contains('is-open'));
    });

    themeOptionBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        applyColorTheme(btn.dataset.themeChoice, true);
        setPopoverOpen(false);
      });
    });

    document.addEventListener('click', (e) => {
      if (themeSwitcher.classList.contains('is-open') && !themeSwitcher.contains(e.target)) {
        setPopoverOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && themeSwitcher.classList.contains('is-open')) {
        setPopoverOpen(false);
        themeTriggerBtn.focus();
      }
    });
  }

  // 7. Переключатель вариантов главного экрана: V1 Photo (index.html) <-> V2 Video (index-video.html)
  const heroSection = document.getElementById('heroSection');
  const heroBgVideo = document.getElementById('heroBgVideo');
  const heroVariantBtns = document.querySelectorAll('[data-hero-switch]');

  if (heroSection && heroVariantBtns.length > 0) {
    const applyHeroVariant = (variant, updateHistory = false) => {
      const isVideo = variant === 'video';
      heroSection.classList.toggle('hero-section--video', isVideo);
      heroSection.setAttribute('data-hero-variant', isVideo ? 'video' : 'photo');

      heroVariantBtns.forEach((btn) => {
        const active = btn.getAttribute('data-hero-switch') === (isVideo ? 'video' : 'photo');
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      if (heroBgVideo) {
        if (isVideo) {
          if (heroBgVideo.preload !== 'auto') {
            heroBgVideo.preload = 'auto';
          }
          const playPromise = heroBgVideo.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => {});
          }
        } else {
          heroBgVideo.pause();
        }
      }

      if (updateHistory && window.location.protocol !== 'file:') {
        const targetFile = isVideo ? 'index-video.html' : 'index.html';
        const hash = window.location.hash || '';
        try {
          window.history.replaceState(null, '', targetFile + hash);
        } catch (e) {}
      }
    };

    // Поддержка параметра ?hero=video или ?hero=photo, иначе берём дефолт текущей страницы
    const params = new URLSearchParams(window.location.search);
    const paramVariant = params.get('hero');
    const defaultVariant =
      paramVariant === 'video' || paramVariant === 'photo'
        ? paramVariant
        : heroSection.getAttribute('data-hero-variant') || 'photo';

    applyHeroVariant(defaultVariant, false);

    heroVariantBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        // Оставляем открытие в новой вкладке по Ctrl/Cmd/колесу мыши стандартным
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        const targetVariant = btn.getAttribute('data-hero-switch');
        applyHeroVariant(targetVariant, true);
      });
    });
  }
});
