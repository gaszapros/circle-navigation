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
  const menuLinks = document.querySelectorAll('.site-menu a[href*="#"]');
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

    menuLinks.forEach((link) => {
      const hash = link.getAttribute('href').split('#')[1];
      if (!hash) return;
      if (currentId && hash === currentId) {
        link.classList.add('active');
      } else if (currentId) {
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

  // 2. Мобильное меню
  const burgerBtn = document.getElementById('burgerBtn');
  const siteMenu = document.getElementById('siteMenu');

  if (burgerBtn && siteMenu) {
    burgerBtn.addEventListener('click', () => {
      siteMenu.classList.toggle('open');
    });

    siteMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        siteMenu.classList.remove('open');
      });
    });
  }

  // 3. Компактное выравнивание одинаковой высоты всех 16 строк в разделе WHY CIRCLENAVIGATION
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
});
