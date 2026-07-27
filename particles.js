/**
 * ParticleHeart — floating particles that drift, gather into a heart
 * outline once the scene is in view, hold briefly, then disperse again.
 * Pure canvas 2D (no Three.js) to keep this smooth on mid-range phones.
 */
class ParticleHeart {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.count = 140;
    this.particles = [];
    this.state = "idle"; // idle -> gathering -> holding -> dispersing -> idle
    this.stateTime = 0;

    this._resize = this._resize.bind(this);
    this._tick = this._tick.bind(this);

    this._resize();
    window.addEventListener("resize", this._resize, { passive: true });

    this._buildParticles();
    this._observe();
  }

  _resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = rect.width;
    this.height = rect.height;
    this.canvas.width = this.width * this.dpr;
    this.canvas.height = this.height * this.dpr;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this._computeHeartPoints();
  }

  _computeHeartPoints() {
    // Parametric heart curve, scaled to fit the canvas.
    const scale = Math.min(this.width, this.height) / 32;
    const cx = this.width / 2;
    const cy = this.height / 2 + scale * 2;
    this.heartPoints = [];
    for (let i = 0; i < this.count; i++) {
      const t = (i / this.count) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      this.heartPoints.push({ x: cx + x * scale, y: cy + y * scale });
    }
  }

  _buildParticles() {
    this.particles = Array.from({ length: this.count }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      homeX: Math.random() * this.width,
      homeY: Math.random() * this.height,
      r: Math.random() * 1.6 + 0.8,
      speed: Math.random() * 0.02 + 0.01,
    }));
  }

  _observe() {
    this.io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            this._start();
          } else {
            this._stopLoop();
            this.state = "idle";
          }
        });
      },
      { threshold: 0.45 }
    );
    this.io.observe(this.canvas);
  }

  _start() {
    if (this._raf) return;
    this.state = this.reducedMotion ? "holding" : "gathering";
    this.stateTime = performance.now();
    this._raf = requestAnimationFrame(this._tick);
  }

  _stopLoop() {
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = null;
  }

  _tick(now) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    const elapsed = now - this.stateTime;

    if (this.state === "gathering" && elapsed > 2200) {
      this.state = "holding";
      this.stateTime = now;
    } else if (this.state === "holding" && elapsed > 2600) {
      this.state = "dispersing";
      this.stateTime = now;
    } else if (this.state === "dispersing" && elapsed > 2200) {
      this.state = "gathering";
      this.stateTime = now;
      // pick new random homes for the disperse target
      this.particles.forEach((p) => {
        p.homeX = Math.random() * this.width;
        p.homeY = Math.random() * this.height;
      });
    }

    this.particles.forEach((p, i) => {
      const target =
        this.state === "gathering" || this.state === "holding"
          ? this.heartPoints[i]
          : { x: p.homeX, y: p.homeY };

      p.x += (target.x - p.x) * p.speed;
      p.y += (target.y - p.y) * p.speed;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(212,175,55,0.75)";
      ctx.shadowColor = "rgba(212,175,55,0.5)";
      ctx.shadowBlur = 4;
      ctx.fill();
    });

    this._raf = requestAnimationFrame(this._tick);
  }
}
