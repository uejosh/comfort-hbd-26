/* ===========================================
   BIRTHDAY GIFT PAGE — MAIN LOGIC
   Handles: gift open, confetti, audio,
   slideshow, particles, easter egg
   =========================================== */

(function () {
  'use strict';

  // ─── DOM References ────────────────────────
  const landing       = document.getElementById('landing');
  const celebration   = document.getElementById('celebration');
  const giftBox       = document.getElementById('gift-box');
  const bgMusic       = document.getElementById('bg-music');
  const soundToggle   = document.getElementById('sound-toggle');
  const replayBtn     = document.getElementById('replay-btn');
  const easterEgg     = document.getElementById('easter-egg');
  const easterClose   = document.querySelector('.easter-egg-close');
  const particlesCanvas = document.getElementById('particles');

  // ─── State ─────────────────────────────────
  let isOpened  = false;
  let isMuted   = false;
  let swiper    = null;

  // ============================================
  // GIFT BOX CLICK → Open animation sequence
  // ============================================
  giftBox.addEventListener('click', handleGiftOpen);
  giftBox.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleGiftOpen();
    }
  });

  function handleGiftOpen() {
    if (isOpened) return;
    isOpened = true;

    // 1. Add "opened" class to trigger CSS lid animation
    giftBox.classList.add('opened');

    // 2. Fire confetti burst after a tiny delay (let lid start moving)
    setTimeout(fireConfetti, 300);

    // 3. Start background music (user-initiated, satisfies autoplay policy)
    playMusic();

    // 4. Transition to celebration screen after box animation completes
    setTimeout(() => {
      landing.classList.remove('active');
      celebration.classList.add('active');

      // 5. Initialize slideshow once celebration is visible
      setTimeout(initSwiper, 400);
    }, 1200);
  }

  // ============================================
  // CONFETTI — Multi-burst celebration effect
  // Uses canvas-confetti library
  // ============================================
  function fireConfetti() {
    // Guard: wait for library to load
    if (typeof confetti === 'undefined') {
      console.warn('canvas-confetti not loaded yet');
      return;
    }

    // Initial big burst from center
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.55 },
      colors: ['#7c3aed', '#f472b6', '#fbbf24', '#fb923c', '#34d399', '#60a5fa'],
      startVelocity: 35,
      gravity: 0.8,
      ticks: 200,
    });

    // Delayed side bursts for a richer effect
    setTimeout(() => {
      confetti({
        particleCount: 60,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.6 },
        colors: ['#f472b6', '#fbbf24', '#7c3aed'],
      });
      confetti({
        particleCount: 60,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.6 },
        colors: ['#f472b6', '#fbbf24', '#7c3aed'],
      });
    }, 400);

    // Final gentle shower
    setTimeout(() => {
      confetti({
        particleCount: 80,
        spread: 100,
        origin: { y: 0.35 },
        colors: ['#a78bfa', '#fbcfe8', '#fde68a'],
        startVelocity: 20,
        gravity: 0.6,
        ticks: 300,
      });
    }, 800);
  }

  // ============================================
  // AUDIO — Play, mute/unmute, loop
  // Only triggered by user click (autoplay-safe)
  // ============================================
  function playMusic() {
    if (!bgMusic) return;

    bgMusic.volume = 0.5;

    const playPromise = bgMusic.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          // Show sound toggle once music is playing
          soundToggle.classList.add('visible');
        })
        .catch((err) => {
          // Autoplay was blocked — show toggle in muted state
          console.warn('Audio play blocked:', err.message);
          soundToggle.classList.add('visible', 'muted');
          isMuted = true;
        });
    }
  }

  // Mute/unmute toggle
  soundToggle.addEventListener('click', () => {
    isMuted = !isMuted;

    if (isMuted) {
      bgMusic.pause();
      soundToggle.classList.add('muted');
    } else {
      bgMusic.play().catch(() => {});
      soundToggle.classList.remove('muted');
    }
  });

  // ============================================
  // SWIPER SLIDESHOW — Smooth, swipeable slider
  // Autoplay with pause-on-interaction
  // Each slide gets a unique entrance animation
  // ============================================

  // Animation names that cycle per slide index
  const SLIDE_ANIMATIONS = [
    'zoom-in',     // scale from small
    'slide-up',    // rise from below
    'rotate-in',   // tilt and straighten
    'flip-in',     // Y-axis flip
    'pop-in',      // bouncy overshoot
    'slide-left',  // enter from left
    'slide-right', // enter from right
    'blur-in',     // defocus → focus
    'drop-in',     // fall from above
  ];

  /**
   * Apply an entrance animation to the currently active slide.
   * Cycles through SLIDE_ANIMATIONS based on the real slide index.
   */
  function applySlideAnimation(swiperInstance) {
    const activeSlide = swiperInstance.slides[swiperInstance.activeIndex];
    if (!activeSlide) return;

    const inner = activeSlide.querySelector('.slide-inner');
    if (!inner) return;

    // Use realIndex so loop duplicates get consistent animations
    const animName = SLIDE_ANIMATIONS[swiperInstance.realIndex % SLIDE_ANIMATIONS.length];

    // Reset animation: remove attr, force reflow, re-apply
    inner.removeAttribute('data-anim');
    void inner.offsetHeight;
    inner.setAttribute('data-anim', animName);
  }

  function initSwiper() {
    // Guard: Swiper must be loaded
    if (typeof Swiper === 'undefined') {
      console.warn('Swiper not loaded yet');
      return;
    }

    swiper = new Swiper('#birthday-swiper', {
      // Core settings
      slidesPerView: 1,
      spaceBetween: 16,
      loop: true,
      grabCursor: true,

      // Smooth transitions
      speed: 800,
      effect: 'fade',
      fadeEffect: { crossFade: true },

      // Autoplay — continues after interaction
      autoplay: {
        delay: 6000,
        disableOnInteraction: false,
        pauseOnMouseEnter: false,
      },

      // Pagination dots
      pagination: {
        el: '.swiper-pagination',
        clickable: true,
        dynamicBullets: true,
      },

      // Navigation arrows (visible on desktop)
      navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
      },

      // Lazy loading for performance
      lazy: {
        loadPrevNext: true,
      },

      // Keyboard accessibility
      keyboard: {
        enabled: true,
        onlyInViewport: true,
      },

      // Touch/swipe settings
      touchRatio: 1.5,
      touchAngle: 45,

      // Apply unique animation on every slide change
      on: {
        init: function () {
          applySlideAnimation(this);
        },
        slideChangeTransitionStart: function () {
          applySlideAnimation(this);
        },
      },
    });
  }

  // ============================================
  // REPLAY — Reset everything and start over
  // ============================================
  replayBtn.addEventListener('click', () => {
    // Destroy swiper instance
    if (swiper) {
      swiper.destroy(true, true);
      swiper = null;
    }

    // Reset screens
    celebration.classList.remove('active');
    landing.classList.add('active');

    // Reset gift box state
    giftBox.classList.remove('opened');
    isOpened = false;

    // Reset music
    if (bgMusic) {
      bgMusic.currentTime = 0;
      bgMusic.pause();
    }
    soundToggle.classList.remove('visible', 'muted');
    isMuted = false;

    // Re-trigger animations by forcing reflow on key elements
    const msgEl = document.getElementById('birthday-message');
    const slideEl = document.getElementById('slideshow-container');
    const closeEl = document.getElementById('closing-message');
    [msgEl, slideEl, closeEl, replayBtn].forEach((el) => {
      el.style.animation = 'none';
      void el.offsetHeight; // force reflow
      el.style.animation = '';
    });

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'instant' });
  });

  // ============================================
  // SPARKLE PARTICLES — Lightweight canvas effect
  // Draws floating sparkle dots in the background
  // ============================================
  (function initParticles() {
    const ctx = particlesCanvas.getContext('2d');
    let particles = [];
    let animationId;
    const MAX_PARTICLES = 40; // Keep lightweight

    // Resize canvas to fill viewport
    function resize() {
      particlesCanvas.width = window.innerWidth;
      particlesCanvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    // Particle class — each is a small glowing dot
    class Particle {
      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * particlesCanvas.width;
        this.y = Math.random() * particlesCanvas.height;
        this.size = Math.random() * 3 + 1;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.speedY = Math.random() * -0.8 - 0.2; // drift upward
        this.opacity = Math.random() * 0.6 + 0.2;
        this.fadeSpeed = Math.random() * 0.005 + 0.002;
        // Random warm/celebratory color
        const colors = [
          'rgba(244, 114, 182,',  // pink
          'rgba(167, 139, 250,',  // purple
          'rgba(251, 191, 36,',   // gold
          'rgba(96, 165, 250,',   // blue
          'rgba(52, 211, 153,',   // green
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.opacity -= this.fadeSpeed;

        // Reset when faded out or off-screen
        if (this.opacity <= 0 || this.y < -10) {
          this.reset();
          this.y = particlesCanvas.height + 10;
          this.opacity = Math.random() * 0.6 + 0.2;
        }
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color + this.opacity + ')';
        ctx.fill();

        // Small glow effect
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 2, 0, Math.PI * 2);
        ctx.fillStyle = this.color + (this.opacity * 0.3) + ')';
        ctx.fill();
      }
    }

    // Create initial particles
    for (let i = 0; i < MAX_PARTICLES; i++) {
      particles.push(new Particle());
    }

    // Animation loop — uses requestAnimationFrame for smooth 60fps
    function animate() {
      ctx.clearRect(0, 0, particlesCanvas.width, particlesCanvas.height);

      particles.forEach((p) => {
        p.update();
        p.draw();
      });

      animationId = requestAnimationFrame(animate);
    }

    animate();

    // Pause particles when tab is hidden (performance)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        cancelAnimationFrame(animationId);
      } else {
        animate();
      }
    });
  })();

  // ============================================
  // EASTER EGG — Visible button + long-press
  // ============================================

  // Visible button trigger
  const secretBtn = document.getElementById('secret-msg-btn');
  if (secretBtn) {
    secretBtn.addEventListener('click', showEasterEgg);
  }

  // Long-press on birthday message as alternative trigger
  (function initEasterEgg() {
    const target = document.getElementById('birthday-message');
    if (!target) return;

    let pressTimer = null;
    const HOLD_DURATION = 1500;

    function startPress(e) {
      e.preventDefault();
      pressTimer = setTimeout(() => {
        showEasterEgg();
      }, HOLD_DURATION);
    }

    function cancelPress() {
      clearTimeout(pressTimer);
    }

    target.addEventListener('touchstart', startPress, { passive: false });
    target.addEventListener('touchend', cancelPress);
    target.addEventListener('touchmove', cancelPress);
    target.addEventListener('mousedown', startPress);
    target.addEventListener('mouseup', cancelPress);
    target.addEventListener('mouseleave', cancelPress);
  })();

  function showEasterEgg() {
    easterEgg.classList.add('visible');
    easterEgg.setAttribute('aria-hidden', 'false');

    // Fire a small confetti burst for fun
    if (typeof confetti !== 'undefined') {
      confetti({
        particleCount: 30,
        spread: 60,
        origin: { y: 0.5 },
        colors: ['#fbbf24', '#f472b6'],
        startVelocity: 15,
      });
    }
  }

  // Close easter egg
  easterClose.addEventListener('click', () => {
    easterEgg.classList.remove('visible');
    easterEgg.setAttribute('aria-hidden', 'true');
  });

  // Close on backdrop click
  easterEgg.addEventListener('click', (e) => {
    if (e.target === easterEgg) {
      easterEgg.classList.remove('visible');
      easterEgg.setAttribute('aria-hidden', 'true');
    }
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && easterEgg.classList.contains('visible')) {
      easterEgg.classList.remove('visible');
      easterEgg.setAttribute('aria-hidden', 'true');
    }
  });

})();
