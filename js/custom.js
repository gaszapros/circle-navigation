/* ==========================================================================
   Circle Navigation Insurance — Custom Scripts
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  if (typeof AOS !== 'undefined') {
    AOS.init({ duration: 700, once: true });
  }

  // 1. Фиксация фона шапки при прокрутке
  const header = document.querySelector('.site-header');
  const isDetailPage = document.body.classList.contains('service-detail-page');

  const handleScroll = () => {
    if (!header) return;
    if (isDetailPage || window.scrollY > 30) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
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
});
