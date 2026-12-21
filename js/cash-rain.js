// Full-viewport 60fps cash rain overlay featuring stylized Swiss purple 1,000 CHF notes & 5 CHF coins.

export class CashRain {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.particles = [];
    this.sparkles = [];
    this.ambientRate = 1.2; // particles per second
    this.spawnCarry = 0;
    this.running = true;
    this.lastTime = 0;
    this.maxParticles = 240;

    this.resize = this.resize.bind(this);
    this.loop = this.loop.bind(this);

    window.addEventListener('resize', this.resize, { passive: true });
    this.resize();
    requestAnimationFrame(this.loop);
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  setAmbientRate(ratePerSec) {
    this.ambientRate = Math.max(0, Math.min(40, Number(ratePerSec) || 0));
  }

  _makeParticle(x, y, vx, vy, kind = null) {
    const isBill = kind ? kind === 'bill' : Math.random() < 0.62;
    return {
      kind: isBill ? 'bill' : 'coin',
      x,
      y,
      vx,
      vy,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 3.8,
      flip: Math.random() * Math.PI * 2,
      vflip: 2.2 + Math.random() * 3.5,
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: isBill ? 24 + Math.random() * 32 : 6 + Math.random() * 12,
      scale: isBill ? 0.78 + Math.random() * 0.45 : 0.8 + Math.random() * 0.35,
      life: 1,
      gravity: isBill ? 120 + Math.random() * 75 : 320 + Math.random() * 140,
      drag: isBill ? 0.988 : 0.996,
      alpha: 0.95,
    };
  }

  burst(count = 36, originX = this.width * 0.5, originY = this.height * 0.28) {
    const n = Math.min(count, 100);
    for (let i = 0; i < n; i += 1) {
      if (this.particles.length >= this.maxParticles) {
        this.particles.shift();
      }
      const angle = -Math.PI * 0.9 + Math.random() * Math.PI * 0.8;
      const speed = 150 + Math.random() * 390;
      const spreadX = (Math.random() - 0.5) * Math.min(260, this.width * 0.4);
      this.particles.push(
        this._makeParticle(
          originX + spreadX,
          originY + (Math.random() - 0.5) * 40,
          Math.cos(angle) * speed * (Math.random() < 0.5 ? 1 : 0.85),
          Math.sin(angle) * speed - 40
        )
      );
    }
  }

  spawnCursorSparkle(x, y) {
    if (this.sparkles.length > 60) this.sparkles.shift();
    const isBill = Math.random() < 0.25;
    this.sparkles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 70,
      vy: -25 - Math.random() * 65,
      life: 0.75 + Math.random() * 0.3,
      maxLife: 1.0,
      label: isBill ? 'CHF' : Math.random() < 0.5 ? '✦' : '★',
      color: isBill ? '#c4b5fd' : Math.random() < 0.5 ? '#fde047' : '#67e8f9',
      size: isBill ? 10 : 12 + Math.random() * 6,
    });
  }

  _drawBill(ctx, p) {
    const flipScale = Math.cos(p.flip);
    const w = 44 * p.scale;
    const h = 22 * p.scale;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.scale(Math.max(0.18, Math.abs(flipScale)) * (flipScale < 0 ? -1 : 1), 1);

    // Swiss 1000 CHF note — iconic violet & cream
    ctx.fillStyle = '#7c3aed';
    ctx.strokeStyle = '#ddd6fe';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 3);
    ctx.fill();
    ctx.stroke();

    // Inner bright band
    ctx.fillStyle = '#a78bfa';
    ctx.fillRect(-w / 2 + 4, -h / 2 + 3, w * 0.42, h - 6);

    // Subtle Swiss cross mark
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-w / 2 + 7, -2.5, 7, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-w / 2 + 9.5, -2, 2, 4);
    ctx.fillRect(-w / 2 + 8.5, -1, 4, 2);

    // Value label
    ctx.fillStyle = '#f5f3ff';
    ctx.font = `800 ${Math.round(8.5 * p.scale)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('1000', w / 2 - 4, 0.5);

    ctx.restore();
  }

  _drawCoin(ctx, p) {
    const r = 9 * p.scale;
    const flip = Math.max(0.22, Math.abs(Math.cos(p.flip * 1.2)));
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot * 0.5);
    ctx.scale(flip, 1);

    ctx.fillStyle = '#eab308';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#713f12';
    ctx.font = `800 ${Math.round(9 * p.scale)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('5', 0, 0.5);

    ctx.restore();
  }

  loop(now) {
    if (!this.running) return;
    if (!this.lastTime) this.lastTime = now;
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    // Ambient spawn
    if (this.ambientRate > 0) {
      this.spawnCarry += this.ambientRate * dt;
      while (this.spawnCarry >= 1) {
        this.spawnCarry -= 1;
        if (this.particles.length < this.maxParticles) {
          this.particles.push(
            this._makeParticle(
              Math.random() * this.width,
              -32,
              (Math.random() - 0.5) * 28,
              40 + Math.random() * 55
            )
          );
        }
      }
    }

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Update & draw particles
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.vy += p.gravity * dt;
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy *= Math.pow(p.drag, dt * 60);
      p.swayPhase += dt * 2.1;
      const sway = Math.sin(p.swayPhase) * p.swayAmp * dt;
      p.x += p.vx * dt + sway;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      p.flip += p.vflip * dt;

      if (p.y > this.height + 60 || p.x < -100 || p.x > this.width + 100) {
        this.particles.splice(i, 1);
        continue;
      }

      if (p.kind === 'bill') {
        this._drawBill(ctx, p);
      } else {
        this._drawCoin(ctx, p);
      }
    }

    // Update & draw cursor sparkles
    for (let i = this.sparkles.length - 1; i >= 0; i -= 1) {
      const s = this.sparkles[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) {
        this.sparkles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.fillStyle = s.color;
      ctx.font = `700 ${Math.round(s.size)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.label, s.x, s.y);
      ctx.restore();
    }

    requestAnimationFrame(this.loop);
  }
}
