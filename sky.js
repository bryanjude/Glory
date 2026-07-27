/**
 * Sky — a small, cheap starfield renderer.
 * Draws slow-drifting stars with a very subtle parallax response to
 * pointer / touch movement. Designed to stay light on mid-range phones:
 * no per-frame allocations, capped star count, pauses when off-screen.
 */
class Sky {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: true });
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.starCount = options.starCount || 90;
    this.parallaxStrength = options.parallaxStrength ?? 10;
    this.stars = [];
    this.pointer = { x: 0, y: 0 };
    this.target = { x: 0, y: 0 };
    this.running = false;
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    this._resize = this._resize.bind(this);
    this._tick = this._tick.bind(this);
    this._onPointer = this._onPointer.bind(this);

    this._resize();
    this._buildStars();

    window.addEventListener("resize", this._resize, { passive: true });
    window.addEventListener("pointermove", this._onPointer, { passive: true });
    window.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches && e.touches[0]) this._onPointer(e.touches[0]);
      },
      { passive: true }
    );

    this._observeVisibility();
  }

  _resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = rect.width;
    this.height = rect.height;
    this.canvas.width = this.width * this.dpr;
    this.canvas.height = this.height * this.dpr;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  _buildStars() {
    this.stars = Array.from({ length: this.starCount }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      r: Math.random() * 1.1 + 0.2,
      baseAlpha: Math.random() * 0.5 + 0.25,
      twinkleSpeed: Math.random() * 0.015 + 0.005,
      phase: Math.random() * Math.PI * 2,
      depth: Math.random() * 0.6 + 0.4, // affects parallax amount
    }));
  }

  _onPointer(e) {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    this.target.x = nx * this.parallaxStrength;
    this.target.y = ny * this.parallaxStrength;
  }

  _observeVisibility() {
    this.io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) this.start();
          else this.stop();
        });
      },
      { threshold: 0.01 }
    );
    this.io.observe(this.canvas);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this._raf = requestAnimationFrame(this._tick);
  }

  stop() {
    this.running = false;
    if (this._raf) cancelAnimationFrame(this._raf);
  }

  _tick(time) {
    if (!this.running) return;

    // Ease pointer toward target for a soft, non-jittery parallax.
    this.pointer.x += (this.target.x - this.pointer.x) * 0.04;
    this.pointer.y += (this.target.y - this.pointer.y) * 0.04;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    for (const s of this.stars) {
      const alpha = this.reducedMotion
        ? s.baseAlpha
        : s.baseAlpha + Math.sin(time * s.twinkleSpeed + s.phase) * 0.2;
      const px = s.x + this.pointer.x * s.depth;
      const py = s.y + this.pointer.y * s.depth;
      ctx.beginPath();
      ctx.arc(px, py, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${Math.max(alpha, 0)})`;
      ctx.fill();
    }

    this._raf = requestAnimationFrame(this._tick);
  }
}
