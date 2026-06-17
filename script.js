// =============================================
//  ALL JS wrapped in DOMContentLoaded
//  so DOM is ready before any code runs
// =============================================
document.addEventListener('DOMContentLoaded', () => {

  // ============================================
  //  HERO SLIDESHOW
  // ============================================
  const SLIDE_INTERVAL = 4800;

  const bgSlider  = document.getElementById('bgSlider');
  const linesWrap = document.getElementById('slideLines');
  const bar       = document.getElementById('progressBar');
  const curNumEl  = document.getElementById('curNum');
  const totNumEl  = document.getElementById('totNum');

  if (bgSlider && linesWrap && bar) {
    const slides  = Array.from(bgSlider.querySelectorAll('.bg-slide'));
    let current   = 0;
    let autoTimer = null;

    // Set total count
    if (totNumEl) totNumEl.textContent = String(slides.length).padStart(2, '0');

    // Build left indicator buttons
    slides.forEach((_, i) => {
      const btn = document.createElement('button');
      if (i === 0) btn.classList.add('active');
      btn.setAttribute('aria-label', `Go to slide ${i + 1}`);
      btn.addEventListener('click', () => { goTo(i); resetTimer(); });
      linesWrap.appendChild(btn);
    });

    const lineBtns = Array.from(linesWrap.querySelectorAll('button'));

    function goTo(idx) {
      slides[current].classList.remove('active');
      lineBtns[current].classList.remove('active');
      current = ((idx % slides.length) + slides.length) % slides.length;
      slides[current].classList.add('active');
      lineBtns[current].classList.add('active');
      if (curNumEl) curNumEl.textContent = String(current + 1).padStart(2, '0');
      animateProgressBar();
    }

    function animateProgressBar() {
      bar.style.transition = 'none';
      bar.style.width = '0%';
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          bar.style.transition = `width ${SLIDE_INTERVAL}ms linear`;
          bar.style.width = '100%';
        });
      });
    }

    function startTimer() {
      autoTimer = setInterval(() => goTo(current + 1), SLIDE_INTERVAL);
    }

    function resetTimer() {
      clearInterval(autoTimer);
      startTimer();
    }

    // Touch / swipe support
    let touchStartX = 0;
    document.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
    });
    document.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 45) {
        goTo(current + (dx < 0 ? 1 : -1));
        resetTimer();
      }
    });

    // Keyboard arrow navigation
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { goTo(current + 1); resetTimer(); }
      if (e.key === 'ArrowLeft')  { goTo(current - 1); resetTimer(); }
    });

    // Pause on hover over slider
    bgSlider.addEventListener('mouseenter', () => clearInterval(autoTimer));
    bgSlider.addEventListener('mouseleave', startTimer);

    // Init
    animateProgressBar();
    startTimer();
  }

  // ============================================
  //  HAMBURGER MOBILE MENU
  // ============================================
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open');
    });

    // Close on link click
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
      });
    });
  }

  // ============================================
  //  HIDE SLIDESHOW BG WHEN SCROLLED PAST HERO
  // ============================================
  const bgSliderEl = document.getElementById('bgSlider');
  const heroWrapper = document.getElementById('heroWrapper');
  const bottomBrand = document.querySelector('.bottom-brand');

  function onScroll() {
    const heroH = window.innerHeight;
    const y = window.scrollY;

    if (bgSliderEl) {
      // Fade out fixed bg once past hero
      const opacity = Math.max(0, 1 - (y / heroH) * 1.4);
      bgSliderEl.style.opacity = opacity;
      bgSliderEl.style.pointerEvents = opacity < 0.05 ? 'none' : 'auto';
    }

    if (bottomBrand) {
      // Hide Pack Xpro branding once scrolled past hero
      bottomBrand.style.opacity = Math.max(0, 1 - (y / heroH) * 2);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  // ============================================
  //  HORIZONTAL PANELS (scroll-driven)
  // ============================================
  const horizontalSection = document.querySelector('.horizontal-section');
  const horizontalTrack   = document.getElementById('horizontalTrack');

  function clamp01(v) { return Math.max(0, Math.min(1, v)); }

  function updateHorizontal() {
    if (!horizontalSection || !horizontalTrack) return;
    const y = window.scrollY;
    const sectionTop = horizontalSection.offsetTop;
    const sectionH   = horizontalSection.offsetHeight;
    const progress   = clamp01((y - sectionTop) / (sectionH - window.innerHeight));
    const move       = horizontalTrack.scrollWidth - window.innerWidth;
    horizontalTrack.style.transform = `translate3d(-${progress * move}px, 0, 0)`;
  }

  // ============================================
  //  SERVICES HORIZONTAL (scroll-driven)
  // ============================================
  const servicesSection = document.querySelector('.services-horizontal-section');
  const servicesTrack   = document.getElementById('servicesTrack');
  const servicesHeader  = document.getElementById('servicesHeader');

  function updateServices() {
    if (!servicesSection || !servicesTrack) return;
    const y = window.scrollY;
    const sectionTop = servicesSection.offsetTop;
    const sectionH   = servicesSection.offsetHeight;
    const progress   = clamp01((y - sectionTop) / (sectionH - window.innerHeight));
    const move       = servicesTrack.scrollWidth - window.innerWidth;
    servicesTrack.style.transform = `translate3d(-${progress * move}px, 0, 0)`;

    if (servicesHeader) {
      servicesHeader.classList.toggle('hide', progress > 0.04);
    }
  }

  // ============================================
  //  COMBINED SCROLL HANDLER
  // ============================================
  function onScrollAll() {
    onScroll();
    updateHorizontal();
    updateServices();
  }

  window.addEventListener('scroll', onScrollAll, { passive: true });
  window.addEventListener('resize', onScrollAll);
  onScrollAll(); // run once on load

  // ============================================
  //  GSAP + ScrollTrigger (attention + featured)
  // ============================================
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    // Attention section — scroll-pinned list animation
    const attentionTl = gsap.timeline({
      scrollTrigger: {
        trigger: '.attention-section',
        start: 'top top',
        end: '+=120%',
        scrub: 1.2,
        pin: '.attention-sticky',
        anticipatePin: 1
      }
    });

    attentionTl
      .to('#attentionIntro', { y: -90, opacity: 0, ease: 'none' }, 0)
      .to('#attentionList',  { y: -330, ease: 'none' }, 0)
      .to('.line-top',       { y: -180, x: 60, ease: 'none' }, 0)
      .to('.line-bottom',    { y: -220, x: -40, ease: 'none' }, 0);

    // Featured title scale
    gsap.to('.featured-title', {
      scale: 0.92,
      opacity: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: '.featured-sticky',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        pin: false
      }
    });

    // Generic reveal animations
    gsap.utils.toArray('.reveal').forEach((el) => {
      gsap.fromTo(el,
        { y: 30, opacity: 0 },
        {
          y: 0, opacity: 1,
          duration: 1.1,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            end: 'top 55%',
            scrub: 1
          }
        }
      );
    });

  } // end GSAP block

  // ============================================
  //  HIT-ME CURSOR (work grid)
  // ============================================
  document.querySelectorAll('.work-img').forEach((box) => {
    const cursor = box.querySelector('.hit-cursor');
    if (!cursor) return;

    box.addEventListener('mousemove', (e) => {
      const rect = box.getBoundingClientRect();
      cursor.style.left = `${e.clientX - rect.left}px`;
      cursor.style.top  = `${e.clientY - rect.top}px`;
    });
  });

  // ============================================
  //  ROTATING TEXT (if element exists)
  // ============================================
  const rotateText = document.getElementById('rotateText');
  if (rotateText) {
    const text = 'MAKE YOUR BUSINESS LOOK GOOD • ';
    rotateText.innerHTML = '';
    [...text].forEach((char, i) => {
      const span = document.createElement('span');
      span.innerText = char;
      span.style.transform = `rotate(${i * 12}deg)`;
      rotateText.appendChild(span);
    });
  }

}); // end DOMContentLoaded