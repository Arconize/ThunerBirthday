// Electric Cobalt, Ice Cyan & Stark White Geometric Shard Particle Engine + Crystalline Flames

import { sound } from './audio.js';

class ShardFX {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.shards = [];
    this.running = false;
    this.paused = false;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  burst(count = 65, originX = 0.5, originY = 0.36) {
    if (this.paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    // Strictly cohesive Electric Blue / Cyan / Stark White palette
    const palette = ['#00e5ff', '#002bff', '#ffffff', '#4df3ff', '#1f4dff'];
    const cx = this.canvas.width * originX;
    const cy = this.canvas.height * originY;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3.2 + Math.random() * 8.5;
      this.shards.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.2,
        size: 5 + Math.random() * 7,
        color: palette[i % palette.length],
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.2,
        diamond: i % 2 === 0,
        life: 1,
        decay: 0.009 + Math.random() * 0.009
      });
    }

    if (!this.running) {
      this.running = true;
      requestAnimationFrame(() => this.loop());
    }
  }

  grandFireworks() {
    this.burst(80, 0.5, 0.3);
    setTimeout(() => this.burst(55, 0.22, 0.38), 240);
    setTimeout(() => this.burst(55, 0.78, 0.38), 480);
    setTimeout(() => this.burst(70, 0.5, 0.26), 780);
  }

  loop() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (this.paused) {
      this.shards = [];
      this.running = false;
      return;
    }

    this.shards = this.shards.filter((p) => p.life > 0);
    for (const p of this.shards) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.16;
      p.vx *= 0.988;
      p.rot += p.vrot;
      p.life -= p.decay;

      this.ctx.save();
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.rot);
      this.ctx.globalAlpha = Math.max(0, p.life);
      this.ctx.fillStyle = p.color;

      // Sharp diamond or acute triangle shard
      this.ctx.beginPath();
      if (p.diamond) {
        this.ctx.moveTo(0, -p.size);
        this.ctx.lineTo(p.size * 0.55, 0);
        this.ctx.lineTo(0, p.size);
        this.ctx.lineTo(-p.size * 0.55, 0);
      } else {
        this.ctx.moveTo(0, -p.size);
        this.ctx.lineTo(p.size * 0.7, p.size * 0.7);
        this.ctx.lineTo(-p.size * 0.7, p.size * 0.5);
      }
      this.ctx.closePath();
      this.ctx.fill();
      this.ctx.restore();
    }

    if (this.shards.length > 0) {
      requestAnimationFrame(() => this.loop());
    } else {
      this.running = false;
    }
  }
}

export function setupFinaleController(fx, getDict) {
  const candles = Array.from(document.querySelectorAll('.candle'));
  const promptEl = document.getElementById('candle-prompt');
  const songBtn = document.getElementById('btn-play-song');
  const micBtn = document.getElementById('btn-blow-mic');
  let micStream = null;

  function stopMic() {
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
  }

  function checkAllOut() {
    if (!candles.some((c) => c.classList.contains('lit'))) {
      promptEl.textContent = getDict().candlesOutMsg;
      fx.grandFireworks();
      sound.playHappyBirthday();
      stopMic();
    }
  }

  function extinguish(c) {
    if (!c.classList.contains('lit')) return;
    c.classList.remove('lit');
    sound.playClick(760);
    fx.burst(24, 0.5, 0.46);
    checkAllOut();
  }

  candles.forEach((c) => {
    c.addEventListener('click', (e) => {
      e.stopPropagation();
      extinguish(c);
    });
    c.addEventListener('pointerenter', (e) => {
      if (e.buttons > 0) extinguish(c);
    });
  });

  document.getElementById('interactive-cake').addEventListener('click', () => {
    const nextLit = candles.find((c) => c.classList.contains('lit'));
    if (nextLit) {
      extinguish(nextLit);
    } else {
      candles.forEach((c) => c.classList.add('lit'));
      promptEl.textContent = getDict().candlePrompt;
      sound.playShard();
    }
  });

  songBtn.addEventListener('click', () => {
    fx.grandFireworks();
    sound.playHappyBirthday();
  });

  micBtn.addEventListener('click', async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      promptEl.textContent = getDict().micDenied;
      return;
    }
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      promptEl.textContent = getDict().micListening;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const actx = new AudioCtx();
      const src = actx.createMediaStreamSource(micStream);
      const analyser = actx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const poll = () => {
        if (!micStream) return;
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        if (avg > 42) {
          const lit = candles.filter((c) => c.classList.contains('lit'));
          if (lit.length > 0) extinguish(lit[0]);
        }
        if (candles.some((c) => c.classList.contains('lit'))) {
          requestAnimationFrame(poll);
        } else {
          actx.close();
        }
      };
      requestAnimationFrame(poll);
    } catch {
      promptEl.textContent = getDict().micDenied;
    }
  });

  return {
    onEnterFinale() {
      candles.forEach((c) => c.classList.add('lit'));
      promptEl.textContent = getDict().candlePrompt;
      fx.grandFireworks();
      setTimeout(() => sound.playHappyBirthday(), 320);
    }
  };
}

export { ShardFX };
