/**
 * L'Angolo delle Meraviglie - Single page, navbar per navigazione
 */

document.addEventListener('DOMContentLoaded', () => {
  const navLinks = document.querySelectorAll('.tabbar-inner .tab');
  const sections = document.querySelectorAll('.section');
  const tabbarInner = document.querySelector('.tabbar-inner');
  const tabbarToggle = document.querySelector('.tabbar-toggle');
  const scrollTopBtn = document.querySelector('.scroll-top');

  // Evidenzia la voce di nav della sezione in vista
  function setActiveNav() {
    const scrollY = window.scrollY;
    const headerOffset = 150;
    let current = 'hero';
    sections.forEach(section => {
      const top = section.offsetTop - headerOffset;
      if (scrollY >= top) current = section.id;
    });
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === '#' + current);
    });
  }

  window.addEventListener('scroll', setActiveNav);
  setActiveNav();

  // Hamburger menu
  if (tabbarToggle && tabbarInner) {
    tabbarToggle.addEventListener('click', () => {
      const isOpen = tabbarToggle.getAttribute('aria-expanded') === 'true';
      tabbarToggle.setAttribute('aria-expanded', !isOpen);
      tabbarInner.classList.toggle('open', !isOpen);
    });
  }

  // Tutti i link interni: smooth scroll + chiudi menu mobile
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (tabbarInner) tabbarInner.classList.remove('open');
        if (tabbarToggle) tabbarToggle.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // Pulsante torna su
  if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
      scrollTopBtn.classList.toggle('visible', window.scrollY > 300);
    });
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
});
