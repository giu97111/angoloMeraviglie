/**
 * L'Angolo delle Meraviglie - Single page, navbar per navigazione
 */

document.addEventListener('DOMContentLoaded', () => {
  const tabbar = document.querySelector('.tabbar');
  const navButtons = document.querySelectorAll('.tabbar-inner .tab[data-section]');
  const sections = document.querySelectorAll('.section');
  const tabbarInner = document.querySelector('.tabbar-inner');
  const tabbarToggle = document.querySelector('.tabbar-toggle');
  const scrollTopBtn = document.querySelector('.scroll-top');
  let navigatingTo = null;
  let scrollEndTimer = null;

  function syncTabbarHeight() {
    if (!tabbar) return;
    const height = Math.ceil(tabbar.getBoundingClientRect().height);
    document.documentElement.style.setProperty('--tabbar-height', `${height}px`);
  }

  function getTabbarOffset() {
    const height = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tabbar-height'));
    return (Number.isFinite(height) ? height : 96) + 12;
  }

  function closeMobileMenu() {
    if (tabbarInner) tabbarInner.classList.remove('open');
    if (tabbarToggle) tabbarToggle.setAttribute('aria-expanded', 'false');
  }

  function setActiveSection(sectionId) {
    navButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.section === sectionId);
    });
  }

  function scrollToSection(target) {
    closeMobileMenu();
    navigatingTo = target.id;
    setActiveSection(target.id);
    const top = window.scrollY + target.getBoundingClientRect().top - getTabbarOffset();
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }

  function setActiveNav() {
    if (navigatingTo) {
      setActiveSection(navigatingTo);
      return;
    }

    const scrollY = window.scrollY;
    const headerOffset = getTabbarOffset();
    let current = 'hero';
    sections.forEach(section => {
      if (scrollY >= section.offsetTop - headerOffset - 1) current = section.id;
    });
    setActiveSection(current);
  }

  function handleScroll() {
    if (navigatingTo) {
      setActiveSection(navigatingTo);
      clearTimeout(scrollEndTimer);
      scrollEndTimer = setTimeout(() => {
        navigatingTo = null;
        setActiveNav();
      }, 120);
      return;
    }
    setActiveNav();
  }

  syncTabbarHeight();
  window.addEventListener('resize', syncTabbarHeight);
  window.addEventListener('scroll', handleScroll, { passive: true });
  setActiveNav();

  if (tabbarToggle && tabbarInner) {
    tabbarToggle.addEventListener('click', () => {
      const isOpen = tabbarToggle.getAttribute('aria-expanded') === 'true';
      tabbarToggle.setAttribute('aria-expanded', String(!isOpen));
      tabbarInner.classList.toggle('open', !isOpen);
    });
  }

  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.section);
      if (target) scrollToSection(target);
    });
  });

  document.querySelector('.tabbar-logo')?.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.getElementById('hero');
    if (target) scrollToSection(target);
  });

  document.querySelectorAll('main a[href^="#"], .footer a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      scrollToSection(target);
    });
  });

  if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
      scrollTopBtn.classList.toggle('visible', window.scrollY > 300);
    }, { passive: true });
    scrollTopBtn.addEventListener('click', () => {
      navigatingTo = 'hero';
      setActiveSection('hero');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  initCarousels();
});

function initCarousels() {
  document.querySelectorAll('[data-carousel]').forEach((root) => {
    const track = root.querySelector('.carousel-track');
    const slides = root.querySelectorAll('.carousel-slide');
    const prevBtn = root.querySelector('.carousel-btn--prev');
    const nextBtn = root.querySelector('.carousel-btn--next');
    const dotsHost = root.querySelector('.carousel-dots');
    const currentEl = root.querySelector('.carousel-current');
    const totalEl = root.querySelector('.carousel-total');

    if (!track || slides.length === 0) return;

    let index = 0;
    const total = slides.length;
    if (totalEl) totalEl.textContent = String(total);

    slides.forEach((_, i) => {
      if (!dotsHost) return;
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'carousel-dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Foto ${i + 1} di ${total}`);
      dot.setAttribute('aria-controls', slides[i].id || '');
      dot.addEventListener('click', () => goTo(i));
      dotsHost.appendChild(dot);
    });

    const dots = dotsHost ? dotsHost.querySelectorAll('.carousel-dot') : [];

    function scrollActiveDotInRow(dot) {
      if (!dotsHost || !dot) return;
      const left = dot.offsetLeft - (dotsHost.clientWidth - dot.offsetWidth) / 2;
      dotsHost.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
    }

    function update(scrollDot = false) {
      track.style.transform = `translateX(-${index * 100}%)`;
      if (currentEl) currentEl.textContent = String(index + 1);
      dots.forEach((dot, i) => {
        const active = i === index;
        dot.setAttribute('aria-selected', String(active));
        dot.tabIndex = active ? 0 : -1;
        if (active && scrollDot) scrollActiveDotInRow(dot);
      });
      slides.forEach((slide, i) => {
        slide.setAttribute('aria-hidden', String(i !== index));
      });
    }

    function goTo(i) {
      index = (i + total) % total;
      update(true);
    }

    prevBtn?.addEventListener('click', () => goTo(index - 1));
    nextBtn?.addEventListener('click', () => goTo(index + 1));

    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goTo(index - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goTo(index + 1);
      }
    });

    let touchStartX = 0;
    let touchDelta = 0;
    const viewport = root.querySelector('.carousel-viewport');
    viewport?.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.changedTouches[0].clientX;
        touchDelta = 0;
      },
      { passive: true }
    );
    viewport?.addEventListener(
      'touchmove',
      (e) => {
        touchDelta = e.changedTouches[0].clientX - touchStartX;
      },
      { passive: true }
    );
    viewport?.addEventListener('touchend', () => {
      if (Math.abs(touchDelta) < 40) return;
      if (touchDelta < 0) goTo(index + 1);
      else goTo(index - 1);
    });

    update(false);
  });
}
