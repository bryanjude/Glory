/**
 * Constellation — samples points along the shape of a short label
 * (initials or a date) by rendering it to an offscreen canvas, then
 * animates stars drifting into those points and connecting with thin
 * lines. Subtle by design — this should read as "almost hidden."
 */
class Constellation {
  constructor(canvas, label) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.label = label || "";
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.progress = 0; // 0 -> 1, drives both position lerp and line reveal

    this._resize = this._resize.bind(this);
    this._tick = this._tick.bind(this);

    this._resize();
    window.addEventListener("resize", this._resize, { passive: true });
    this._observe();
  }

  _resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = rect.width;
    this.height = rect.height;
    this.canvas.width = this.width * this.dpr;
    this.canvas.height = this.height * this.dpr;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this._samplePoints();
  }

  _samplePoints() {
    const off = document.createElement("canvas");
    off.width = this.width;
    off.height = this.height;
    const octx = off.getContext("2d");
    const fontSize = Math.min(this.width * 0.28, 96);
    octx.fillStyle = "#fff";
    octx.font = `600 ${fontSize}px "Playfair Display", serif`;
    octx.textAlign = "center";
    octx.textBaseline = "middle";
    octx.fillText(this.label, this.width / 2, this.height / 2);

    const data = octx.getImageData(0, 0, this.width, this.height).data;
    const step = 5;
    const points = [];
    for (let y = 0; y < this.height; y += step) {
      for (let x = 0; x < this.width; x += step) {
        const alpha = data[(y * this.width + x) * 4 + 3];
        if (alpha > 128) points.push({ x, y });
      }
    }
    // Cap the number of points for performance; sample evenly across the array.
    const maxPoints = 60;
    this.targets = [];
    if (points.length) {
      const stride = Math.max(1, Math.floor(points.length / maxPoints));
      for (let i = 0; i < points.length; i += stride) this.targets.push(points[i]);
    }

    this.stars = this.targets.map((t) => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      targetX: t.x,
      targetY: t.y,
      r: Math.random() * 1.2 + 0.6,
    }));
  }

  _observe() {
    this.io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) this._start();
          else this._stop();
        });
      },
      { threshold: 0.4 }
    );
    this.io.observe(this.canvas);
  }

  _start() {
    if (this._raf) return;
    if (this.reducedMotion) this.progress = 1;
    this._raf = requestAnimationFrame(this._tick);
  }

  _stop() {
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = null;
  }

  _tick() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    if (this.progress < 1) this.progress += 0.006;

    this.stars.forEach((s) => {
      s.x += (s.targetX - s.x) * 0.03;
      s.y += (s.targetY - s.y) * 0.03;
    });

    // Faint connecting lines once mostly converged.
    if (this.progress > 0.55) {
      ctx.strokeStyle = `rgba(212,175,55,${(this.progress - 0.55) * 0.5})`;
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      for (let i = 1; i < this.stars.length; i++) {
        const a = this.stars[i - 1];
        const b = this.stars[i];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 26) {
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
        }
      }
      ctx.stroke();
    }

    this.stars.forEach((s) => {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.fill();
    });

    this._raf = requestAnimationFrame(this._tick);
  }
}
