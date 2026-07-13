/* ═══════════════════════════════════════════════════════
   GLOBAL DOLLAR BANK — Complete JavaScript
   Splash → Nav → Particles → Counters → Scroll FX
═══════════════════════════════════════════════════════ */

'use strict';

/* ──────────────────────────────────────────
   1. SPLASH SCREEN
────────────────────────────────────────── */
(function initSplash() {
  const splash = document.getElementById('splash-screen');
  if (!splash) return;

  document.body.classList.add('splash-active');

  // Dismiss after 3.2 s (vault animation ~3s + small buffer)
  setTimeout(() => {
    splash.classList.add('hidden');
    document.body.classList.remove('splash-active');

    // Remove from DOM after fade completes
    splash.addEventListener('transitionend', () => splash.remove(), { once: true });

    // Show security widget shortly after splash clears
    setTimeout(showSecurityWidget, 800);
  }, 3200);
})();

/* ──────────────────────────────────────────
   2. SECURITY WIDGET
────────────────────────────────────────── */
function showSecurityWidget() {
  const widget = document.getElementById('secWidget');
  if (!widget) return;

  widget.classList.add('visible');

  // Auto-hide after 6 s, then re-show on scroll stop
  setTimeout(() => {
    widget.classList.remove('visible');
  }, 6000);

  // Re-show every time user stops scrolling for 2 s
  let scrollTimer;
  window.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    widget.classList.remove('visible');
    scrollTimer = setTimeout(() => widget.classList.add('visible'), 2000);
  }, { passive: true });
}

/* ──────────────────────────────────────────
   3. NAVBAR — scroll class + mobile burger
────────────────────────────────────────── */
(function initNavbar() {
  const navbar  = document.getElementById('navbar');
  const burger  = document.getElementById('navBurger');
  const links   = document.querySelector('.nav-links');
  if (!navbar) return;

  // Scrolled class
  function onScroll() {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile burger toggle
  if (burger && links) {
    burger.addEventListener('click', () => {
      const open = links.classList.toggle('mobile-open');
      burger.setAttribute('aria-expanded', open);
      // Animate burger → X
      const spans = burger.querySelectorAll('span');
      if (open) {
        spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        spans[1].style.opacity   = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
      } else {
        spans[0].style.transform = '';
        spans[1].style.opacity   = '';
        spans[2].style.transform = '';
      }
    });

    // Close on link click
    links.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        links.classList.remove('mobile-open');
        burger.setAttribute('aria-expanded', 'false');
        const spans = burger.querySelectorAll('span');
        spans[0].style.transform = '';
        spans[1].style.opacity   = '';
        spans[2].style.transform = '';
      });
    });
  }

  // Active nav link highlighting on scroll
  const sections = document.querySelectorAll('section[id], footer[id]');
  const navAnchors = document.querySelectorAll('.nav-links a');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navAnchors.forEach(a => {
          a.style.color = '';
          if (a.getAttribute('href') === '#' + entry.target.id) {
            a.style.color = 'var(--gold)';
          }
        });
      }
    });
  }, { threshold: 0.3 });

  sections.forEach(s => sectionObserver.observe(s));
})();

/* ──────────────────────────────────────────
   4. HERO PARTICLES
────────────────────────────────────────── */
(function initParticles() {
  const container = document.getElementById('heroParticles');
  if (!container) return;

  const PARTICLE_COUNT = 35;
  const colors = ['var(--gold)', 'var(--gold-bright)', 'var(--green)', 'rgba(255,215,0,0.6)'];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const p = document.createElement('div');
    p.className = 'particle';

    const size     = Math.random() * 4 + 1;          // 1–5 px
    const left     = Math.random() * 100;             // % across
    const duration = Math.random() * 15 + 8;         // 8–23 s
    const delay    = Math.random() * 12;              // stagger
    const color    = colors[Math.floor(Math.random() * colors.length)];

    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${left}%;
      background: ${color};
      animation-duration: ${duration}s;
      animation-delay: -${delay}s;
    `;

    container.appendChild(p);
  }
})();

/* ──────────────────────────────────────────
   5. COUNTER ANIMATIONS (Hero Stats)
────────────────────────────────────────── */
(function initCounters() {
  const counters = document.querySelectorAll('.stat-num[data-target]');
  if (!counters.length) return;

  // Format large numbers with commas / compact notation
  function formatNumber(n, target) {
    if (target >= 1_000_000_000) {
      return (n / 1_000_000_000).toFixed(n >= 1_000_000_000 ? 1 : 2) + 'B';
    }
    if (target >= 1_000_000) {
      return (n / 1_000_000).toFixed(1) + 'M';
    }
    return Math.round(n).toLocaleString();
  }

  function animateCounter(el) {
    const target   = parseInt(el.dataset.target, 10);
    const duration = 2200;  // ms
    const start    = performance.now();

    function step(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased    = 1 - Math.pow(1 - progress, 3);
      const current  = eased * target;

      el.textContent = formatNumber(current, target);

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = formatNumber(target, target);
      }
    }

    requestAnimationFrame(step);
  }

  // Only start when hero section is in view
  const heroSection = document.getElementById('hero');
  if (!heroSection) return;

  let countersStarted = false;

  const heroObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !countersStarted) {
      countersStarted = true;
      counters.forEach(el => animateCounter(el));
      heroObserver.disconnect();
    }
  }, { threshold: 0.4 });

  heroObserver.observe(heroSection);
})();

/* ──────────────────────────────────────────
   6. SCROLL REVEAL (Intersection Observer)
────────────────────────────────────────── */
(function initScrollReveal() {
  // Generic .reveal elements
  const revealEls = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => revealObserver.observe(el));

  // Feature cards — staggered delay from data-delay attribute
  const featureCards = document.querySelectorAll('.feature-card[data-delay]');

  const cardObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.delay || '0', 10);
        setTimeout(() => entry.target.classList.add('visible'), delay);
        cardObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

  featureCards.forEach(el => cardObserver.observe(el));

  // Add .reveal to section children that don't already have it
  const autoRevealSelectors = [
    '.flow-step',
    '.p2p-card',
    '.wealth-feat',
    '.plan',
    '.fee-item',
    '.sg-card',
    '.card-tier',
    '.founder-card',
    '.founder-quote',
    '.escrow-step',
  ];

  autoRevealSelectors.forEach(selector => {
    document.querySelectorAll(selector).forEach((el, i) => {
      if (!el.classList.contains('reveal')) {
        el.classList.add('reveal');
        el.style.transitionDelay = (i * 80) + 'ms';
        revealObserver.observe(el);
      }
    });
  });
})();

/* ──────────────────────────────────────────
   7. DONUT CHART ANIMATION (AI Wealth)
────────────────────────────────────────── */
(function initDonutChart() {
  const userArc = document.querySelector('.donut-user');
  const bankArc = document.querySelector('.donut-bank');
  if (!userArc || !bankArc) return;

  // Set initial state (hidden)
  const circumference = 2 * Math.PI * 80; // r=80 → ~502.65
  userArc.style.strokeDasharray = `0 ${circumference}`;
  bankArc.style.strokeDasharray = `0 ${circumference}`;

  const wealthSection = document.getElementById('wealth');
  if (!wealthSection) return;

  let animated = false;

  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !animated) {
      animated = true;

      // 70% of circumference for user, 30% for bank
      const userLen = circumference * 0.70;
      const bankLen = circumference * 0.30;

      // User arc: starts at top (offset = 0, after rotation)
      setTimeout(() => {
        userArc.style.transition = 'stroke-dasharray 1.2s cubic-bezier(0.4,0,0.2,1)';
        userArc.style.strokeDasharray  = `${userLen} ${circumference - userLen}`;
        userArc.style.strokeDashoffset = '0';
      }, 200);

      // Bank arc: starts right after user arc ends
      setTimeout(() => {
        bankArc.style.transition = 'stroke-dasharray 0.8s cubic-bezier(0.4,0,0.2,1)';
        bankArc.style.strokeDasharray  = `${bankLen} ${circumference - bankLen}`;
        bankArc.style.strokeDashoffset = `-${userLen}`;
      }, 900);

      observer.disconnect();
    }
  }, { threshold: 0.4 });

  observer.observe(wealthSection);
})();

/* ──────────────────────────────────────────
   8. P2P MILESTONE BAR ANIMATION
────────────────────────────────────────── */
(function initMilestoneBar() {
  const bars = document.querySelectorAll('.milestone-fill');
  if (!bars.length) return;

  // We'll animate to a demo value (e.g. 34%) to show live progress feel
  const demoProgress = 34;

  const p2pSection = document.getElementById('p2p');
  if (!p2pSection) return;

  let triggered = false;

  const obs = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !triggered) {
      triggered = true;
      setTimeout(() => {
        bars.forEach(bar => {
          bar.style.transition = 'width 1.5s cubic-bezier(0.4,0,0.2,1)';
          bar.style.width = demoProgress + '%';
        });
      }, 300);
      obs.disconnect();
    }
  }, { threshold: 0.3 });

  obs.observe(p2pSection);
})();

/* ──────────────────────────────────────────
   9. SMOOTH SCROLL for anchor links
────────────────────────────────────────── */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();

      const navHStr = getComputedStyle(document.documentElement).getPropertyValue('--nav-h').trim();
      const navH    = parseInt(navHStr, 10) || 72;
      const top    = target.getBoundingClientRect().top + window.scrollY - navH - 16;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ──────────────────────────────────────────
   10. HERO CARD 3D TILT on mouse move
────────────────────────────────────────── */
(function initCardTilt() {
  const mockup = document.querySelector('.hero-card-mockup');
  const card   = document.querySelector('.card-front');
  if (!mockup || !card) return;

  mockup.addEventListener('mousemove', (e) => {
    const rect   = mockup.getBoundingClientRect();
    const cx     = rect.left + rect.width  / 2;
    const cy     = rect.top  + rect.height / 2;
    const dx     = (e.clientX - cx) / (rect.width  / 2);  // -1 to 1
    const dy     = (e.clientY - cy) / (rect.height / 2);  // -1 to 1

    const rotY   =  dx * 14;   // degrees
    const rotX   = -dy * 10;

    card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.04)`;
  });

  mockup.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.transition = 'transform 0.5s ease';
    setTimeout(() => card.style.transition = '', 500);
  });
})();

/* ──────────────────────────────────────────
   11. PARALLAX — subtle hero grid shift
────────────────────────────────────────── */
(function initParallax() {
  const grid = document.querySelector('.hero-bg-grid');
  if (!grid) return;

  window.addEventListener('scroll', () => {
    const offset = window.scrollY * 0.2;
    grid.style.transform = `translateY(${offset}px)`;
  }, { passive: true });
})();

/* ──────────────────────────────────────────
   12. PRICING PLAN HOVER GLOW EFFECT
────────────────────────────────────────── */
(function initPlanGlow() {
  document.querySelectorAll('.plan, .card-tier, .feature-card, .p2p-card').forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width)  * 100;
      const y = ((e.clientY - rect.top)  / rect.height) * 100;
      el.style.setProperty('--mouse-x', x + '%');
      el.style.setProperty('--mouse-y', y + '%');
    });
  });
})();

/* ──────────────────────────────────────────
   13. COLOUR SWATCH — copy hex on click
────────────────────────────────────────── */
(function initSwatchCopy() {
  document.querySelectorAll('.swatch').forEach(swatch => {
    swatch.style.cursor = 'pointer';
    swatch.title = 'Click to copy hex';

    swatch.addEventListener('click', () => {
      const hex = getComputedStyle(swatch).getPropertyValue('--c').trim();
      if (!hex) return;

      navigator.clipboard.writeText(hex).then(() => {
        const label = swatch.querySelector('.swatch-label');
        const orig  = label ? label.innerHTML : '';
        if (label) label.innerHTML = 'Copied!';
        setTimeout(() => { if (label) label.innerHTML = orig; }, 1200);
      }).catch(() => {/* clipboard not available */});
    });
  });
})();

/* ──────────────────────────────────────────
   14. LIVE TICKER — pause on hover
────────────────────────────────────────── */
(function initTicker() {
  const ticker = document.querySelector('.ticker-inner');
  if (!ticker) return;

  ticker.addEventListener('mouseenter', () => {
    ticker.style.animationPlayState = 'paused';
  });
  ticker.addEventListener('mouseleave', () => {
    ticker.style.animationPlayState = 'running';
  });
})();

/* ──────────────────────────────────────────
   15. REFERRAL LINK GENERATOR (Demo)
────────────────────────────────────────── */
(function initReferralDemo() {
  // If the user clicks "Start Earning Now" we show a fake referral link toast
  document.querySelectorAll('a[href="#onboarding"]').forEach(btn => {
    if (!btn.textContent.includes('Earning')) return;

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const demoCode = 'GDB-' + Math.random().toString(36).substring(2, 8).toUpperCase();
      showToast(`🔗 Your referral link: globalbank.app/r/${demoCode}`);
    });
  });
})();

/* ──────────────────────────────────────────
   16. TOAST NOTIFICATION SYSTEM
────────────────────────────────────────── */
function showToast(message, duration = 4000) {
  let toastWrap = document.getElementById('toast-wrap');
  if (!toastWrap) {
    toastWrap = document.createElement('div');
    toastWrap.id = 'toast-wrap';
    toastWrap.style.cssText = `
      position: fixed;
      bottom: 80px;
      right: 24px;
      z-index: 9000;
      display: flex;
      flex-direction: column;
      gap: 10px;
      pointer-events: none;
    `;
    document.body.appendChild(toastWrap);
  }

  const toast = document.createElement('div');
  toast.style.cssText = `
    background: rgba(10,10,15,0.96);
    border: 1px solid rgba(201,168,76,0.3);
    border-radius: 10px;
    padding: 14px 20px;
    font-size: 0.85rem;
    color: #f0f0f0;
    font-family: 'Inter', sans-serif;
    backdrop-filter: blur(20px);
    box-shadow: 0 8px 32px rgba(0,0,0,0.5);
    max-width: 320px;
    opacity: 0;
    transform: translateY(10px);
    transition: all 0.3s ease;
    pointer-events: auto;
  `;
  toast.textContent = message;
  toastWrap.appendChild(toast);

  // Animate in
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      toast.style.opacity   = '1';
      toast.style.transform = 'translateY(0)';
    });
  });

  // Animate out
  setTimeout(() => {
    toast.style.opacity   = '0';
    toast.style.transform = 'translateY(10px)';
    toast.addEventListener('transitionend', () => toast.remove(), { once: true });
  }, duration);
}

/* ──────────────────────────────────────────
   17. SECTION BADGE ENTRANCE  
    (gold left-border sweep on first view)
────────────────────────────────────────── */
(function initBadgeEntrance() {
  const badges = document.querySelectorAll('.section-badge');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animation = 'badgeFadeIn 0.6s ease forwards';
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  // Inject keyframe once
  if (!document.getElementById('badge-kf')) {
    const style = document.createElement('style');
    style.id = 'badge-kf';
    style.textContent = `
      @keyframes badgeFadeIn {
        from { opacity: 0; transform: scale(0.85); }
        to   { opacity: 1; transform: scale(1); }
      }
    `;
    document.head.appendChild(style);
  }

  badges.forEach(b => {
    b.style.opacity = '0';
    obs.observe(b);
  });
})();

/* ──────────────────────────────────────────
   18. MOUSE-FOLLOW GLOW on glass cards
    (CSS var injection for radial spotlight)
────────────────────────────────────────── */
(function injectGlowStyle() {
  const style = document.createElement('style');
  style.textContent = `
    .feature-card::before,
    .plan::before,
    .p2p-card::before,
    .card-tier::before {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: radial-gradient(
        200px circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
        rgba(201,168,76,0.06),
        transparent 70%
      );
      pointer-events: none;
      z-index: 0;
    }
    .feature-card, .plan, .p2p-card, .card-tier {
      position: relative;
      overflow: hidden;
    }
    .feature-card > *, .plan > *, .p2p-card > *, .card-tier > * {
      position: relative;
      z-index: 1;
    }
  `;
  document.head.appendChild(style);
})();

/* ──────────────────────────────────────────
   19. PERFORMANCE — requestIdleCallback polyfill
────────────────────────────────────────── */
window.requestIdleCallback = window.requestIdleCallback || function(cb) {
  return setTimeout(() => cb({ timeRemaining: () => 50 }), 1);
};

/* ──────────────────────────────────────────
   20. INIT LOG
────────────────────────────────────────── */
requestIdleCallback(() => {
  console.log(
    '%c🏦 GLOBAL DOLLAR BANK%c\nSecure. Global. Elite.\nv1.0.0 — All systems operational.',
    'color:#ffd700;font-size:1.2rem;font-weight:700;',
    'color:#a0a0b0;font-size:0.85rem;'
  );
});
