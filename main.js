/**
 * Main — wires the config data into the DOM and drives all
 * scroll-based reveals and interactions. Kept as small, focused
 * functions so each scene's behavior can be found and edited on its own.
 */
(function () {
  "use strict";

  const cfg = SITE_CONFIG;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  /* ============================================================
   * 1. Loader
   * ========================================================== */
  function runLoader() {
    const loader = document.getElementById("loader");
    const fill = document.getElementById("loader-fill");
    let progress = 0;
    const step = () => {
      progress += (100 - progress) * 0.08 + 0.6;
      fill.style.width = Math.min(progress, 100) + "%";
      if (progress < 100) {
        requestAnimationFrame(step);
      } else {
        setTimeout(() => {
          loader.classList.add("is-hidden");
          setTimeout(() => loader.remove(), 900);
          revealHero();
        }, 250);
      }
    };
    requestAnimationFrame(step);
  }

  /* ============================================================
   * 2. Smooth scroll (Lenis) + GSAP ScrollTrigger sync
   * ========================================================== */
  let lenis;
  function initSmoothScroll() {
    if (reducedMotion || typeof Lenis === "undefined") return;
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    if (window.ScrollTrigger) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }
  }

  function scrollToSelector(selector) {
    const target = document.querySelector(selector);
    if (!target) return;
    if (lenis) lenis.scrollTo(target, { duration: 1.4 });
    else target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  }

  /* ============================================================
   * 3. Scene 1 — Hero lines
   * ========================================================== */
  function revealHero() {
    const container = document.getElementById("hero-lines");
    cfg.heroLines.forEach((line, i) => {
      const el = document.createElement("p");
      el.className = "hero-line fade-line";
      el.textContent = line;
      container.appendChild(el);
      setTimeout(() => el.classList.add("is-visible"), 300 + i * 650);
    });

    const sky1 = document.getElementById("sky-canvas");
    if (sky1) new Sky(sky1, { starCount: 100, parallaxStrength: 12 });
  }

  document.getElementById("begin-btn").addEventListener("click", () => {
    scrollToSelector("#scene-journey");
  });

  /* ============================================================
   * 4. Generic on-scroll fade-in observer
   * ========================================================== */
  function observeFadeLines() {
    const els = document.querySelectorAll(".fade-line");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    els.forEach((el) => io.observe(el));
  }

  /* ============================================================
   * 5. Scene 3 — Timeline
   * ========================================================== */
  function buildTimeline() {
    const list = document.getElementById("timeline-list");
    cfg.timeline.forEach((item) => {
      const el = document.createElement("div");
      el.className = "timeline-item";
      el.innerHTML = `
        <span class="timeline-node"></span>
        <div class="timeline-card glass">
          <span class="timeline-date">${item.date}</span>
          <h3 class="timeline-label">${item.label}</h3>
          <p class="timeline-text">${item.text}</p>
        </div>`;
      list.appendChild(el);
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-active");
        });
      },
      { threshold: 0.5 }
    );
    list.querySelectorAll(".timeline-item").forEach((el) => io.observe(el));
  }

  /* ============================================================
   * 6. Scene 4 — Gallery
   * ========================================================== */
  function buildGallery() {
    const track = document.getElementById("gallery-track");
    cfg.gallery.forEach((item, i) => {
      const card = document.createElement("figure");
      card.className = "gallery-card glass";
      card.innerHTML = `
        <div class="gallery-image-wrap">
          <img src="${item.src}" alt="${item.caption}" loading="lazy" data-full="${item.src}" />
        </div>
        <figcaption class="gallery-meta">
          <span class="gallery-date">${item.date}</span>
          <h3 class="gallery-caption">${item.caption}</h3>
          <p class="gallery-memory">${item.memory}</p>
        </figcaption>`;
      track.appendChild(card);
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("in-view", entry.isIntersecting);
        });
      },
      { root: track, threshold: 0.6 }
    );
    track.querySelectorAll(".gallery-card").forEach((el) => io.observe(el));

    track.querySelectorAll("img").forEach((img) => {
      img.addEventListener("click", () => openLightbox(img.dataset.full, img.alt));
    });
  }

  function openLightbox(src, alt) {
    const lightbox = document.getElementById("lightbox");
    const img = document.getElementById("lightbox-img");
    img.src = src;
    img.alt = alt;
    lightbox.classList.add("is-open");
  }

  document.getElementById("lightbox-close").addEventListener("click", () => {
    document.getElementById("lightbox").classList.remove("is-open");
  });
  document.getElementById("lightbox").addEventListener("click", (e) => {
    if (e.target.id === "lightbox") e.currentTarget.classList.remove("is-open");
  });

  /* ============================================================
   * 7. Scene 5 — Letter (typed reveal)
   * ========================================================== */
  function buildLetter() {
    const body = document.getElementById("letter-body");
    const paras = cfg.letter.map((text) => {
      const p = document.createElement("p");
      p.className = "letter-para";
      body.appendChild(p);
      return { el: p, text };
    });

    let started = false;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !started) {
            started = true;
            typeParagraphs(paras);
          }
        });
      },
      { threshold: 0.3 }
    );
    io.observe(body);
  }

  function typeParagraphs(paras, index = 0) {
    if (index >= paras.length) return;
    const { el, text } = paras[index];
    el.style.opacity = 1;

    if (reducedMotion) {
      el.textContent = text;
      typeParagraphs(paras, index + 1);
      return;
    }

    let i = 0;
    const cursor = document.createElement("span");
    cursor.className = "letter-cursor";
    const typeChar = () => {
      if (i <= text.length) {
        el.textContent = text.slice(0, i);
        el.appendChild(cursor);
        i++;
        setTimeout(typeChar, 18 + Math.random() * 22);
      } else {
        cursor.remove();
        setTimeout(() => typeParagraphs(paras, index + 1), 400);
      }
    };
    typeChar();
  }

  /* ============================================================
   * 8. Scene 6 — Reflection cards
   * ========================================================== */
  function buildReflections() {
    const grid = document.getElementById("reflection-grid");
    cfg.reflections.forEach((item) => {
      const card = document.createElement("div");
      card.className = "reflection-card glass";
      card.innerHTML = `
        <h3 class="reflection-title">${item.title}</h3>
        <p class="reflection-text">${item.text}</p>`;
      grid.appendChild(card);
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );
    grid.querySelectorAll(".reflection-card").forEach((el, i) => {
      el.style.transitionDelay = `${i * 90}ms`;
      io.observe(el);
    });
  }

  /* ============================================================
   * 9. Scene 7 & 8 — particle heart + constellation
   * ========================================================== */
  function initCanvasScenes() {
    const particlesCanvas = document.getElementById("particles-canvas");
    if (particlesCanvas) new ParticleHeart(particlesCanvas);

    const constellationCanvas = document.getElementById("constellation-canvas");
    if (constellationCanvas) new Constellation(constellationCanvas, cfg.constellationLabel);

    const sky2 = document.getElementById("sky-canvas-2");
    if (sky2) new Sky(sky2, { starCount: 70, parallaxStrength: 8 });
  }

  /* ============================================================
   * 10. Scene 11 — Final sequence
   * ========================================================== */
  function buildFinal() {
    document.getElementById("final-message").textContent = cfg.finalMessage;
    const promptBtn = document.getElementById("final-prompt-btn");
    promptBtn.textContent = cfg.finalPrompt;
    document.getElementById("final-thanks-1").textContent = cfg.finalThanks[0];
    document.getElementById("final-thanks-2").textContent = cfg.finalThanks[1];

    const link = document.getElementById("whatsapp-link");
    link.href = `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(cfg.whatsappMessage)}`;

    let shown = false;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !shown) {
            shown = true;
            setTimeout(() => promptBtn.classList.add("is-visible"), 1200);
          }
        });
      },
      { threshold: 0.5 }
    );
    io.observe(document.getElementById("scene-final"));

    promptBtn.addEventListener("click", () => {
      document.getElementById("final-followup").classList.add("is-visible");
      promptBtn.style.display = "none";
    });

    buildFireflies();
  }

  function buildFireflies() {
    const scene = document.getElementById("scene-final");
    if (reducedMotion) return;
    for (let i = 0; i < 14; i++) {
      const f = document.createElement("div");
      f.className = "firefly";
      f.style.left = Math.random() * 100 + "%";
      f.style.top = Math.random() * 100 + "%";
      f.style.animation = `firefly-drift ${8 + Math.random() * 6}s ease-in-out ${Math.random() * 4}s infinite`;
      scene.appendChild(f);
    }
    if (!document.getElementById("firefly-keyframes")) {
      const style = document.createElement("style");
      style.id = "firefly-keyframes";
      style.textContent = `
        @keyframes firefly-drift {
          0%, 100% { transform: translate(0,0); opacity: 0.2; }
          50% { transform: translate(${(Math.random() * 40 - 20).toFixed(0)}px, -30px); opacity: 0.9; }
        }`;
      document.head.appendChild(style);
    }
  }

  /* ============================================================
   * 11. Floating navigation (progress + hide on scroll down)
   * ========================================================== */
  function buildNav() {
    const nav = document.getElementById("story-nav");
    const scenes = Array.from(document.querySelectorAll("[data-scene]"));
    scenes.forEach((scene) => {
      const dot = document.createElement("span");
      dot.className = "nav-dot";
      dot.dataset.scene = scene.dataset.scene;
      nav.appendChild(dot);
    });

    const dots = nav.querySelectorAll(".nav-dot");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            dots.forEach((d) => d.classList.toggle("is-active", d.dataset.scene === entry.target.dataset.scene));
          }
        });
      },
      { threshold: 0.5 }
    );
    scenes.forEach((s) => io.observe(s));

    let lastY = window.scrollY;
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const y = window.scrollY;
          if (y > lastY && y > 80) nav.classList.add("nav-hidden");
          else nav.classList.remove("nav-hidden");
          lastY = y;
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  /* ============================================================
   * 12. Music player
   * ========================================================== */
  function initMusicPlayer() {
    const audio = document.getElementById("bg-audio");
    const player = document.getElementById("music-player");
    const toggle = document.getElementById("music-toggle");
    const icon = document.getElementById("music-icon");
    const title = document.getElementById("music-title");
    const timeEl = document.getElementById("music-time");
    const volume = document.getElementById("music-volume");

    audio.src = cfg.music.src;
    audio.volume = Number(volume.value);
    title.textContent = cfg.music.title;

    const playIcon = '<path d="M8 5v14l11-7z"/>';
    const pauseIcon = '<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>';

    function formatTime(s) {
      if (!isFinite(s)) return "0:00";
      const m = Math.floor(s / 60);
      const sec = Math.floor(s % 60)
        .toString()
        .padStart(2, "0");
      return `${m}:${sec}`;
    }

    toggle.addEventListener("click", () => {
      if (audio.paused) {
        audio.play().catch(() => {});
        icon.innerHTML = pauseIcon;
        player.classList.add("is-expanded");
      } else {
        audio.pause();
        icon.innerHTML = playIcon;
      }
    });

    audio.addEventListener("timeupdate", () => {
      timeEl.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
    });

    volume.addEventListener("input", () => {
      audio.volume = Number(volume.value);
    });

    // Soft fade helper exposed for scene transitions if needed later.
    window.__fadeAudio = (target, duration = 800) => {
      const start = audio.volume;
      const startTime = performance.now();
      function step(now) {
        const t = Math.min((now - startTime) / duration, 1);
        audio.volume = start + (target - start) * t;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    };
  }

  /* ============================================================
   * 13. Cursor glow (desktop) / touch ripple (mobile)
   * ========================================================== */
  function initPointerEffects() {
    if (isTouch) {
      document.addEventListener(
        "touchstart",
        (e) => {
          const touch = e.touches[0];
          const ripple = document.createElement("div");
          ripple.className = "touch-ripple";
          ripple.style.left = touch.clientX + "px";
          ripple.style.top = touch.clientY + "px";
          document.body.appendChild(ripple);
          setTimeout(() => ripple.remove(), 950);
        },
        { passive: true }
      );
    } else {
      const glow = document.getElementById("cursor-glow");
      window.addEventListener(
        "pointermove",
        (e) => {
          glow.classList.add("is-active");
          glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
        },
        { passive: true }
      );
      window.addEventListener("pointerleave", () => glow.classList.remove("is-active"));
    }
  }

  /* ============================================================
   * Init
   * ========================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    buildTimeline();
    buildGallery();
    buildLetter();
    buildReflections();
    buildFinal();
    buildNav();
    initMusicPlayer();
    initPointerEffects();
    initSmoothScroll();
    initCanvasScenes();
    observeFadeLines();
    runLoader();
  });
})();
